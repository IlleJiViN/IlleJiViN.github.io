import test from 'node:test';
import assert from 'node:assert/strict';
import {DOMAINS, HOBBIES, INTERSECTIONS} from '../data/archiveData';
import {
  ATLAS_2D_VIEWBOX,
  buildAcousticWavePath,
  compute2DConnectionArcs,
  compute2DMatrixNodes,
  compute2DMeridians,
  compute2DTrackLines,
  getConnectedMatrixPeers,
} from './atlasGraph2d';

test('compute2DMatrixNodes generates 12 distinct bounded coordinates inside viewBox', () => {
  const points = compute2DMatrixNodes(INTERSECTIONS);
  assert.equal(points.length, 12);

  const coordSet = new Set<string>();
  for (const pt of points) {
    assert.ok(pt.x > 0 && pt.x < ATLAS_2D_VIEWBOX.width);
    assert.ok(pt.y > 0 && pt.y < ATLAS_2D_VIEWBOX.height);
    assert.ok(pt.leftPercent > 0 && pt.leftPercent < 100);
    assert.ok(pt.topPercent > 0 && pt.topPercent < 100);
    coordSet.add(`${pt.x},${pt.y}`);
  }
  assert.equal(coordSet.size, 12);
});

test('getConnectedMatrixPeers returns 3 hobby peers and 2 domain peers without self', () => {
  const {hobbyPeers, domainPeers} = getConnectedMatrixPeers(INTERSECTIONS, '01-B');
  assert.equal(hobbyPeers.length, 3);
  assert.equal(domainPeers.length, 2);
  assert.ok(hobbyPeers.every((n) => n.hobbyId === 'rhythm-audio' && n.id !== '01-B'));
  assert.ok(domainPeers.every((n) => n.domainId === 'audio-multimodal' && n.id !== '01-B'));
});

test('compute2DConnectionArcs produces 5 valid quadratic Bezier arcs for any selected node', () => {
  const points = compute2DMatrixNodes(INTERSECTIONS);
  const arcs = compute2DConnectionArcs(points, '02-D');
  assert.equal(arcs.length, 5);
  assert.equal(arcs.filter((a) => a.axis === 'hobby').length, 3);
  assert.equal(arcs.filter((a) => a.axis === 'domain').length, 2);
  for (const arc of arcs) {
    assert.match(arc.pathD, /^M [\d.]+ [\d.]+ Q [\d.-]+ [\d.-]+ [\d.]+ [\d.]+$/);
  }
});

test('compute2DTrackLines and compute2DMeridians cover all 3 hobbies and 4 domains', () => {
  const tracks = compute2DTrackLines(HOBBIES);
  const meridians = compute2DMeridians(DOMAINS);
  assert.equal(tracks.length, 3);
  assert.equal(meridians.length, 4);
  assert.ok(buildAcousticWavePath(100, 700, 120).startsWith('M 100.0'));
});
