export const ROOT_ID = 'illejivin';

type GraphNode = { id: string; title: string; kind: string; area?: string };
type Graph = { nodes: GraphNode[]; edges: { source: string; target: string }[] };
export type DragPoint = { id: string; x: number; y: number };
export type MotionPoint = {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  degree: number;
  halfWidth: number;
  phase: number;
};
type Spring = { start: MotionPoint; end: MotionPoint; length: number };
export type GraphMotion = {
  width: number;
  height: number;
  nodes: Map<string, MotionPoint>;
  points: MotionPoint[];
  springs: Spring[];
};

// Branch bearings and reach keep the first frame legible before motion starts.
// Leaves fan out around their own field, even when new public articles appear.
const branches: Record<string, readonly [number, number]> = {
  'area:research': [-143, 0.59],
  'area:dev': [-29, 0.6],
  'area:activity': [39, 0.58],
  'area:system': [131, 0.64],
  'scope:personal': [-71, 0.76],
  'scope:school': [86, 0.79],
  'scope:external': [166, 0.76],
};

function fraction(id: string) {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) / 4294967296;
}

function bearing(id: string): readonly [number, number] {
  return branches[id] ?? [fraction(id) * 360, 0.68];
}

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

function bound(node: MotionPoint, width: number, height: number) {
  const inset = clamp(width * .04, 10, 76);
  const margin = Math.min(node.halfWidth + inset, width / 2);
  node.x = clamp(node.x, margin, width - margin);
  const top = clamp(height * .055, 20, 58);
  node.y = clamp(node.y, top, height - top - 22);
}

function point(title: string, id: string, x: number, y: number): MotionPoint {
  let labelWidth = 0;
  for (const char of title) labelWidth += char.charCodeAt(0) > 255 ? 15 : 8.6;
  return {
    x, y, homeX: x, homeY: y, vx: 0, vy: 0, ax: 0, ay: 0,
    degree: 0, halfWidth: Math.max(17, labelWidth / 2), phase: fraction(id) * 2 * Math.PI,
  };
}

// Bounds include the point, its centered label below it, and a small reading gap.
function separate(points: MotionPoint[], width: number, height: number, pinned?: MotionPoint) {
  const root = points[0];
  for (let a = 0; a < points.length; a++) {
    for (let b = a + 1; b < points.length; b++) {
      const first = points[a];
      const second = points[b];
      if (first === root && second === pinned) continue;
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const overlapX = first.halfWidth + second.halfWidth + 10 - Math.abs(dx);
      const overlapY = 45 - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) continue;
      const firstShare = first === root || first === pinned ? 0 : second === pinned ? 1 : 0.5;
      const shiftX = overlapX < overlapY ? Math.sign(dx || 1) * overlapX : 0;
      const shiftY = overlapY <= overlapX ? Math.sign(dy || 1) * overlapY : 0;
      first.x -= firstShare * shiftX;
      first.y -= firstShare * shiftY;
      second.x += (1 - firstShare) * shiftX;
      second.y += (1 - firstShare) * shiftY;
      if (firstShare > 0) bound(first, width, height);
      if (firstShare < 1) bound(second, width, height);
    }
  }
}

export function createGraphMotion(graph: Graph, width: number, height: number): GraphMotion {
  const root = point(ROOT_ID, ROOT_ID, width / 2, height / 2);
  const nodes = new Map([[ROOT_ID, root]]);
  const leaves = new Map<string, GraphNode[]>();
  for (const node of graph.nodes) {
    if (node.kind !== 'private' && node.kind !== 'public') continue;
    const key = node.area ?? '';
    const siblings = leaves.get(key) ?? [];
    siblings.push(node);
    leaves.set(key, siblings);
  }
  for (const siblings of leaves.values()) {
    siblings.sort((a, b) => Number(b.kind === 'private') - Number(a.kind === 'private') || a.id.localeCompare(b.id, 'en'));
  }

  for (const node of graph.nodes) {
    let [angle, reach] = bearing(node.id);
    if (node.kind === 'private' || node.kind === 'public') {
      const siblings = leaves.get(node.area ?? '')!;
      const index = siblings.indexOf(node);
      const spread = Math.min(73, (siblings.length - 1) * 36);
      const offset = siblings.length === 1 ? (fraction(node.id) < 0.5 ? -11 : 14) : spread * (index / (siblings.length - 1) - 0.5);
      angle = bearing('area:' + node.area)[0] + offset;
      reach = 1.005 + fraction(node.id) * 0.075;
    }
    const radians = angle * Math.PI / 180;
    const x = root.x + (width / 2 - clamp(width * .05, 24, 110)) * reach * Math.cos(radians);
    const y = root.y + (height / 2 - clamp(height * .095, 38, 95)) * reach * Math.sin(radians);
    const body = point(node.title, node.id, x, y);
    bound(body, width, height);
    nodes.set(node.id, body);
  }
  const points = Array.from(nodes.values());
  for (let i = 0; i < 8; i++) separate(points, width, height);
  for (const body of points) {
    body.homeX = body.x;
    body.homeY = body.y;
  }

  const springs: Spring[] = [];
  function connect(startId: string, endId: string) {
    const start = nodes.get(startId);
    const end = nodes.get(endId);
    if (!start || !end) return;
    springs.push({ start, end, length: Math.hypot(end.x - start.x, end.y - start.y) });
    start.degree++;
    end.degree++;
  }
  for (const node of graph.nodes) {
    if (node.kind === 'area' || node.kind === 'scope') connect(ROOT_ID, node.id);
  }
  for (const link of graph.edges) connect(link.source, link.target);
  return { width, height, nodes, points, springs };
}

export function moveGraphNode(scene: GraphMotion, id: string, x: number, y: number) {
  const body = scene.nodes.get(id);
  if (!body || id === ROOT_ID) return;
  body.x = x;
  body.y = y;
  body.vx = 0;
  body.vy = 0;
  bound(body, scene.width, scene.height);
}

export function stepGraphMotion(
  scene: GraphMotion, deltaSeconds: number, elapsedSeconds: number,
  drag?: DragPoint | null, ambient = true,
) {
  const { points, springs, width, height } = scene;
  if (drag) moveGraphNode(scene, drag.id, drag.x, drag.y);
  const pinned = drag ? scene.nodes.get(drag.id) : undefined;
  const dt = clamp(deltaSeconds, 0, 1 / 20);
  const damping = Math.exp(-5.6 * dt);
  for (const body of points) {
    const phase = body.phase;
    const driftX = ambient ? 8 * Math.sin(elapsedSeconds * 0.44 + phase) + 2 * Math.sin(elapsedSeconds * 0.69 - phase) : 0;
    const driftY = ambient ? 7 * Math.cos(elapsedSeconds * 0.49 + phase * 1.3) + 2 * Math.sin(elapsedSeconds * 0.32 + phase) : 0;
    body.ax = 7 * (body.homeX + driftX - body.x);
    body.ay = 7 * (body.homeY + driftY - body.y);
  }
  for (const { start, end, length } of springs) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.hypot(dx, dy);
    const tension = 12 * (distance - length) / Math.max(1, distance);
    // A little sideways pull carries a dragged branch's movement to its neighbors.
    const fx = tension * dx + 3.5 * (dx - (end.homeX - start.homeX));
    const fy = tension * dy + 3.5 * (dy - (end.homeY - start.homeY));
    start.ax += fx;
    start.ay += fy;
    end.ax -= fx;
    end.ay -= fy;
  }
  for (const body of points) {
    if (body === points[0] || body === pinned) continue;
    body.vx = (body.vx + body.ax * dt) * damping;
    body.vy = (body.vy + body.ay * dt) * damping;
    body.x += body.vx * dt;
    body.y += body.vy * dt;
    bound(body, width, height);
  }
  separate(points, width, height, pinned);
}
