import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createGraphMotion,
  moveGraphNode,
  ROOT_ID,
  stepGraphMotion,
} from '../app/workspace/graph-motion.ts';

const areas = ['research', 'dev', 'activity', 'system'];
const scopes = ['school', 'personal', 'external'];
const graph = {
  nodes: [
    ...areas.map(area => ({ id: `area:${area}`, kind: 'area', area, title: area })),
    ...scopes.map(scope => ({ id: `scope:${scope}`, kind: 'scope', title: scope })),
    ...areas.map(area => ({ id: `private:${area}`, kind: 'private', area, title: '????' })),
    { id: 'public:1', kind: 'public', area: 'research', title: 'Article', scopes: ['personal'] },
  ],
  edges: [
    ...areas.map(area => ({ source: `area:${area}`, target: `private:${area}` })),
    { source: 'area:research', target: 'public:1' },
    { source: 'scope:personal', target: 'public:1' },
  ],
};

function assertRadialLayout(scene, width, height) {
  const center = scene.nodes.get(ROOT_ID);
  assert.equal(center.x, width / 2);
  assert.equal(center.y, height / 2);
  const quadrants = new Set();
  for (const { id, kind } of graph.nodes) {
    const { x, y } = scene.nodes.get(id);
    assert.ok(x > 0 && x < width && y > 0 && y < height, `${id} outside map`);
    if ((kind === 'area' || kind === 'scope') && x !== center.x && y !== center.y) {
      quadrants.add(`${Math.sign(x - center.x)},${Math.sign(y - center.y)}`);
    }
  }
  assert.equal(quadrants.size, 4);
}

for (const [width, height] of [[840, 420], [340, 440]]) {
  test(`branches surround a fixed center at ${width} × ${height}, including during idle motion`, () => {
    const scene = createGraphMotion(graph, width, height);
    assertRadialLayout(scene, width, height);
    const initial = graph.nodes.map(({ id }) => {
      const { x, y } = scene.nodes.get(id);
      return { id, x, y };
    });
    for (let frame = 1; frame <= 150; frame++) {
      stepGraphMotion(scene, 1 / 60, frame / 60, null, true);
    }
    assertRadialLayout(scene, width, height);
    assert.ok(initial.some(({ id, x, y }) => {
      const current = scene.nodes.get(id);
      return Math.hypot(current.x - x, current.y - y) > 0.5;
    }), 'outer nodes should move while idle');
  });
}

test('dragging a branch pulls its connected leaf and leaves the center in place', () => {
  const dragged = createGraphMotion(graph, 840, 420);
  const untouched = createGraphMotion(graph, 840, 420);
  const hub = dragged.nodes.get('area:dev');
  const drag = { id: 'area:dev', x: (hub.x + 420) / 2, y: (hub.y + 210) / 2 };
  moveGraphNode(dragged, drag.id, drag.x, drag.y);
  assert.equal(hub.x, drag.x);
  assert.equal(hub.y, drag.y);
  for (let frame = 1; frame <= 60; frame++) {
    stepGraphMotion(dragged, 1 / 60, frame / 60, drag, false);
    stepGraphMotion(untouched, 1 / 60, frame / 60, null, false);
  }
  const leaf = dragged.nodes.get('private:dev');
  const baseline = untouched.nodes.get('private:dev');
  assert.ok(Math.hypot(leaf.x - baseline.x, leaf.y - baseline.y) > 1);
  assert.equal(dragged.nodes.get(ROOT_ID).x, 420);
  assert.equal(dragged.nodes.get(ROOT_ID).y, 210);
});

test('an off-canvas drag keeps the marker and its label inside the narrow map', () => {
  const scene = createGraphMotion(graph, 340, 440);
  const id = 'scope:external';
  const node = scene.nodes.get(id);
  for (const target of [-1000, 1000]) {
    moveGraphNode(scene, id, target, target);
    assert.ok(node.x - node.halfWidth >= 0 && node.x + node.halfWidth <= scene.width);
    assert.ok(node.y > 0 && node.y + 22 < scene.height);
  }
});
