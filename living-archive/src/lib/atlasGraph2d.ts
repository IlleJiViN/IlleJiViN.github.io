import type {
  DomainAxis,
  HobbyAxis,
  IntersectionNode,
} from '../data/archiveData';

export const ATLAS_2D_VIEWBOX = {
  width: 780,
  height: 430,
} as const;

export const ATLAS_2D_ROW_Y = [114, 224, 334] as const;
export const ATLAS_2D_COL_X = [232, 390, 548, 706] as const;

export interface Matrix2DNodePoint {
  node: IntersectionNode;
  x: number;
  y: number;
  leftPercent: number;
  topPercent: number;
}

export interface Matrix2DConnectionArc {
  id: string;
  axis: 'hobby' | 'domain';
  fromId: string;
  toId: string;
  pathD: string;
  midX: number;
  midY: number;
}

export interface Matrix2DTrackLine {
  hobby: HobbyAxis;
  y: number;
  startX: number;
  endX: number;
  waveformPathD: string;
}

export interface Matrix2DMeridianAxis {
  domain: DomainAxis;
  x: number;
  topY: number;
  bottomY: number;
}

export function compute2DMatrixNodes(
  intersections: IntersectionNode[]
): Matrix2DNodePoint[] {
  return intersections.map((node) => {
    const x = ATLAS_2D_COL_X[node.colIndex] ?? ATLAS_2D_COL_X[0];
    const y = ATLAS_2D_ROW_Y[node.rowIndex] ?? ATLAS_2D_ROW_Y[0];
    return {
      node,
      x,
      y,
      leftPercent: Number(((x / ATLAS_2D_VIEWBOX.width) * 100).toFixed(4)),
      topPercent: Number(((y / ATLAS_2D_VIEWBOX.height) * 100).toFixed(4)),
    };
  });
}

export function getConnectedMatrixPeers(
  intersections: IntersectionNode[],
  activeNodeId: string
): {
  hobbyPeers: IntersectionNode[];
  domainPeers: IntersectionNode[];
} {
  const active = intersections.find((n) => n.id === activeNodeId);
  if (!active) {
    return {hobbyPeers: [], domainPeers: []};
  }

  const hobbyPeers = intersections.filter(
    (n) => n.id !== active.id && n.hobbyId === active.hobbyId
  );
  const domainPeers = intersections.filter(
    (n) => n.id !== active.id && n.domainId === active.domainId
  );

  return {hobbyPeers, domainPeers};
}

export function compute2DConnectionArcs(
  points: Matrix2DNodePoint[],
  activeNodeId: string
): Matrix2DConnectionArc[] {
  const pointById = new Map(points.map((p) => [p.node.id, p]));
  const active = pointById.get(activeNodeId);
  if (!active) return [];

  const arcs: Matrix2DConnectionArc[] = [];

  for (const peer of points) {
    if (peer.node.id === active.node.id) continue;

    if (peer.node.hobbyId === active.node.hobbyId) {
      const dx = peer.x - active.x;
      const dist = Math.abs(dx);
      // Arch cleanly above Row 0 & Row 1, and below Row 2 so arcs never collide with labels
      const direction = active.node.rowIndex === 2 ? 1 : -1;
      const lift = direction * (24 + dist * 0.085);
      const cx = (active.x + peer.x) / 2;
      const cy = active.y + lift;

      arcs.push({
        id: `arc-h-${active.node.id}-${peer.node.id}`,
        axis: 'hobby',
        fromId: active.node.id,
        toId: peer.node.id,
        pathD: `M ${active.x} ${active.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${peer.x} ${peer.y}`,
        midX: cx,
        midY: (active.y + cy) / 2,
      });
    } else if (peer.node.domainId === active.node.domainId) {
      const dy = peer.y - active.y;
      const dist = Math.abs(dy);
      // Curve gently left for rightmost column, right otherwise
      const direction = active.node.colIndex === 3 ? -1 : 1;
      const bow = direction * (22 + dist * 0.11);
      const cx = active.x + bow;
      const cy = (active.y + peer.y) / 2;

      arcs.push({
        id: `arc-d-${active.node.id}-${peer.node.id}`,
        axis: 'domain',
        fromId: active.node.id,
        toId: peer.node.id,
        pathD: `M ${active.x} ${active.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${peer.x} ${peer.y}`,
        midX: (active.x + cx) / 2,
        midY: cy,
      });
    }
  }

  return arcs;
}

export function buildAcousticWavePath(
  startX: number,
  endX: number,
  baselineY: number,
  amplitude = 7.5,
  cycles = 6
): string {
  const steps = 64;
  const span = endX - startX;
  const commands: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + span * t;
    // Envelope tapers smoothly at both ends so the waveform blends cleanly into the frame
    const envelope = Math.sin(Math.PI * t);
    const wave = Math.sin(t * Math.PI * 2 * cycles) * amplitude * envelope;
    const y = baselineY + wave;
    commands.push(
      `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    );
  }

  return commands.join(' ');
}

export function compute2DTrackLines(hobbies: HobbyAxis[]): Matrix2DTrackLine[] {
  const startX = 186;
  const endX = 744;

  return hobbies.map((hobby) => {
    const y = ATLAS_2D_ROW_Y[hobby.rowIndex] ?? ATLAS_2D_ROW_Y[0];
    return {
      hobby,
      y,
      startX,
      endX,
      waveformPathD: buildAcousticWavePath(startX, endX, y, 7, 7),
    };
  });
}

export function compute2DMeridians(domains: DomainAxis[]): Matrix2DMeridianAxis[] {
  return domains.map((domain) => ({
    domain,
    x: ATLAS_2D_COL_X[domain.colIndex] ?? ATLAS_2D_COL_X[0],
    topY: 66,
    bottomY: 382,
  }));
}
