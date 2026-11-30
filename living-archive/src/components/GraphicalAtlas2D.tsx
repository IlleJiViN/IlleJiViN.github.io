import {useMemo} from 'react';
import {motion} from 'motion/react';
import {
  DOMAINS,
  HOBBIES,
  INTERSECTIONS,
  type DomainId,
  type HobbyId,
  type IntersectionNode,
} from '../data/archiveData';
import {
  getIntersectionByCoords,
  isIntersectionActiveByFilter,
  moveBoardSelection,
  type BoardFilter,
  type MoveDirection,
} from '../lib/archiveLogic';
import {
  ATLAS_2D_VIEWBOX,
  compute2DConnectionArcs,
  compute2DMatrixNodes,
  compute2DMeridians,
  compute2DTrackLines,
  getConnectedMatrixPeers,
} from '../lib/atlasGraph2d';

interface GraphicalAtlas2DProps {
  theme: 'dark' | 'light';
  selectedNodeId: string;
  hoveredNodeId: string | null;
  filter: BoardFilter;
  onSelectNode: (nodeId: string) => void;
  onHoverNode: (nodeId: string | null) => void;
  onToggleHobby: (hobbyId: HobbyId) => void;
  onToggleDomain: (domainId: DomainId) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface NodeGlyphProps {
  node: IntersectionNode;
  x: number;
  y: number;
  isSelected: boolean;
  isHovered: boolean;
  isPeer: boolean;
  isFilteredIn: boolean;
  theme: 'dark' | 'light';
}

function NodeGlyph({
  node,
  x,
  y,
  isSelected,
  isHovered,
  isPeer,
  isFilteredIn,
  theme,
}: NodeGlyphProps) {
  const isDark = theme === 'dark';
  const brassColor = isDark ? '#c69a5c' : '#8d642b';
  const inkPrimary = isDark ? '#eae6dc' : '#1b1a18';
  const inkMuted = isDark ? '#8b8477' : '#6c665b';
  const canvasFill = isDark ? '#141311' : '#ebe5d9';

  const glyphOpacity = !isFilteredIn
    ? 0.18
    : isSelected || isHovered
      ? 1
      : isPeer
        ? 0.92
        : 0.7;

  const strokeColor = isSelected
    ? brassColor
    : isHovered
      ? inkPrimary
      : isPeer
        ? brassColor
        : inkMuted;

  const coreFill = isSelected
    ? brassColor
    : isHovered
      ? inkPrimary
      : canvasFill;

  const scale = isSelected ? 1.14 : isHovered ? 1.08 : 1;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      style={{
        opacity: glyphOpacity,
        transition: 'opacity 220ms ease, transform 220ms cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      {/* Selected Architectural Corner Targeting Reticle */}
      {isSelected && (
        <g stroke={brassColor} strokeWidth="1.25" fill="none" opacity="0.9">
          <path d="M -22 -14 L -22 -22 L -14 -22" />
          <path d="M 14 -22 L 22 -22 L 22 -14" />
          <path d="M -22 14 L -22 22 L -14 22" />
          <path d="M 14 22 L 22 22 L 22 14" />
        </g>
      )}

      {/* Subtle Hover Ring Reticle (geometric octagon, not a circular Go stone) */}
      {isHovered && !isSelected && (
        <polygon
          points="-18,-8 -8,-18 8,-18 18,-8 18,8 8,18 -8,18 -18,8"
          fill="none"
          stroke={brassColor}
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.75"
        />
      )}

      {/* Row 0 (Rhythm & Audio): Acoustic Resonator Diamond with Harmonic Wings */}
      {node.rowIndex === 0 && (
        <g>
          <path
            d="M -20 0 L -13 0 M 13 0 L 20 0"
            stroke={strokeColor}
            strokeWidth={isSelected ? '1.6' : '1.1'}
          />
          <polygon
            points="0,-13 13,0 0,13 -13,0"
            fill={canvasFill}
            stroke={strokeColor}
            strokeWidth={isSelected ? '1.8' : '1.25'}
          />
          <polygon
            points="0,-6.5 6.5,0 0,6.5 -6.5,0"
            fill={coreFill}
            stroke={strokeColor}
            strokeWidth="1"
          />
        </g>
      )}

      {/* Row 1 (Strategy & Play): Architectural Square Frame + Rotated Compass Diamond */}
      {node.rowIndex === 1 && (
        <g>
          <rect
            x="-11.5"
            y="-11.5"
            width="23"
            height="23"
            fill={canvasFill}
            stroke={strokeColor}
            strokeWidth={isSelected ? '1.8' : '1.25'}
          />
          <polygon
            points="0,-7.5 7.5,0 0,7.5 -7.5,0"
            fill={coreFill}
            stroke={strokeColor}
            strokeWidth="1"
          />
          <path
            d="M -16 0 L -11.5 0 M 11.5 0 L 16 0 M 0 -16 L 0 -11.5 M 0 11.5 L 0 16"
            stroke={strokeColor}
            strokeWidth="1"
            opacity="0.7"
          />
        </g>
      )}

      {/* Row 2 (Walking & Off-Duty): Editorial Cadence Brackets + Vertical Lozenge */}
      {node.rowIndex === 2 && (
        <g>
          <path
            d="M -13 -11 L -16 -11 L -16 11 L -13 11 M 13 -11 L 16 -11 L 16 11 L 13 11"
            fill="none"
            stroke={strokeColor}
            strokeWidth={isSelected ? '1.6' : '1.2'}
          />
          <polygon
            points="0,-12 8.5,0 0,12 -8.5,0"
            fill={canvasFill}
            stroke={strokeColor}
            strokeWidth={isSelected ? '1.7' : '1.2'}
          />
          <rect
            x="-2.8"
            y="-5.5"
            width="5.6"
            height="11"
            fill={coreFill}
            stroke={strokeColor}
            strokeWidth="0.9"
          />
        </g>
      )}

      {/* Crisp Coordinate Label Below Each Glyph */}
      <text
        x="0"
        y="31"
        textAnchor="middle"
        fill={isSelected ? brassColor : isHovered ? inkPrimary : inkMuted}
        fontSize="9.5"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
        fontWeight={isSelected ? '600' : '400'}
        letterSpacing="0.03em"
      >
        {node.coordinate}
      </text>
    </g>
  );
}

export function GraphicalAtlas2D({
  theme,
  selectedNodeId,
  hoveredNodeId,
  filter,
  onSelectNode,
  onHoverNode,
  onToggleHobby,
  onToggleDomain,
}: GraphicalAtlas2DProps) {
  const points = useMemo(() => compute2DMatrixNodes(INTERSECTIONS), []);
  const tracks = useMemo(() => compute2DTrackLines(HOBBIES), []);
  const meridians = useMemo(() => compute2DMeridians(DOMAINS), []);

  const selectedNode =
    INTERSECTIONS.find((n) => n.id === selectedNodeId) ?? INTERSECTIONS[1];
  const activeNodeId = hoveredNodeId ?? selectedNode.id;
  const activePoint =
    points.find((p) => p.node.id === activeNodeId) ?? points[1];
  const activeNode = activePoint.node;

  const activeHobby =
    HOBBIES.find((h) => h.id === activeNode.hobbyId) ?? HOBBIES[0];
  const activeDomain =
    DOMAINS.find((d) => d.id === activeNode.domainId) ?? DOMAINS[0];

  const {hobbyPeers, domainPeers} = useMemo(
    () => getConnectedMatrixPeers(INTERSECTIONS, activeNodeId),
    [activeNodeId]
  );

  const peerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const p of hobbyPeers) ids.add(p.id);
    for (const p of domainPeers) ids.add(p.id);
    return ids;
  }, [hobbyPeers, domainPeers]);

  const arcs = useMemo(
    () => compute2DConnectionArcs(points, activeNodeId),
    [points, activeNodeId]
  );

  const isDark = theme === 'dark';
  const brass = isDark ? '#c69a5c' : '#8d642b';
  const hairline = isDark ? 'rgba(234,230,220,0.12)' : 'rgba(27,26,24,0.13)';
  const hairlineStrong = isDark
    ? 'rgba(234,230,220,0.26)'
    : 'rgba(27,26,24,0.28)';
  const inkPrimary = isDark ? '#eae6dc' : '#1b1a18';
  const inkSecondary = isDark ? '#b4ad9f' : '#4a463f';
  const inkMuted = isDark ? '#8b8477' : '#6c665b';

  const handleNodeKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    node: IntersectionNode
  ) => {
    const keyMap: Record<string, MoveDirection | undefined> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };
    const direction = keyMap[event.key];
    if (!direction) return;

    event.preventDefault();
    const nextCoords = moveBoardSelection(
      node.rowIndex,
      node.colIndex,
      direction,
      HOBBIES.length,
      DOMAINS.length
    );
    const nextNode = getIntersectionByCoords(
      INTERSECTIONS,
      nextCoords.rowIndex,
      nextCoords.colIndex
    );
    if (nextNode) {
      onSelectNode(nextNode.id);
    }
  };

  return (
    <div
      data-testid="graphical-atlas-2d"
      data-selected-node={selectedNode.id}
      className="relative overflow-hidden border hairline-border bg-[var(--surface)]/92"
    >
      {/* Top Architectural Coordinate Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline-border px-4 py-2.5 text-[11px] font-mono-tabular">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-medium text-brass">{activeNode.coordinate}</span>
          <span aria-hidden="true" className="text-ink-muted">
            ·
          </span>
          <span className="truncate text-ink-primary">
            {activeHobby.labelEn} × {activeDomain.shortEn}
          </span>
        </div>
        <span className="text-ink-muted whitespace-nowrap shrink-0">
          2D Graphical Matrix
        </span>
      </div>

      {/* Main Responsive 2D Vector Diagram + Accessible Native Button Hit Layer */}
      <div className="relative w-full aspect-[780/430] select-none">
        <svg
          viewBox={`0 0 ${ATLAS_2D_VIEWBOX.width} ${ATLAS_2D_VIEWBOX.height}`}
          className="h-full w-full block"
          role="img"
          aria-label="Hobby by Domain 2D graphical intersection matrix"
        >
          <defs>
            {/* Subtle architectural blueprint micro-grid */}
            <pattern
              id={`atlas-grid-${theme}`}
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke={hairline}
                strokeWidth="0.6"
                opacity="0.45"
              />
            </pattern>
          </defs>

          {/* Architectural Grid Surface inside the Plot Area */}
          <rect
            x="180"
            y="58"
            width="572"
            height="332"
            fill={`url(#atlas-grid-${theme})`}
            stroke={hairline}
            strokeWidth="1"
          />

          {/* Corner Registration Marks on the Plot Area */}
          <g stroke={brass} strokeWidth="1.1" opacity="0.65">
            <path d="M 180 68 L 180 58 L 190 58" fill="none" />
            <path d="M 742 58 L 752 58 L 752 68" fill="none" />
            <path d="M 180 380 L 180 390 L 190 390" fill="none" />
            <path d="M 742 390 L 752 390 L 752 380" fill="none" />
          </g>

          {/* 4 Vertical Domain Meridian Axes */}
          {meridians.map(({domain, x, topY, bottomY}) => {
            const isDomainFiltered = filter.domainId === domain.id;
            const isDomainDimmed =
              filter.domainId !== null && filter.domainId !== domain.id;
            const isActiveColumn = activeNode.domainId === domain.id;

            return (
              <g
                key={domain.id}
                style={{
                  opacity: isDomainDimmed ? 0.25 : 1,
                  transition: 'opacity 220ms ease',
                }}
              >
                <line
                  x1={x}
                  y1={topY}
                  x2={x}
                  y2={bottomY}
                  stroke={
                    isDomainFiltered || isActiveColumn ? brass : hairlineStrong
                  }
                  strokeWidth={isDomainFiltered ? '1.35' : '0.9'}
                  strokeDasharray={isActiveColumn ? undefined : '2 4'}
                  opacity={isActiveColumn || isDomainFiltered ? 0.65 : 0.7}
                />
                {/* Top Domain Axis Header */}
                <text
                  x={x}
                  y={27}
                  textAnchor="middle"
                  fill={isDomainFiltered || isActiveColumn ? brass : inkPrimary}
                  fontSize="11.5"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                  fontWeight={isDomainFiltered || isActiveColumn ? '600' : '500'}
                >
                  {domain.code}
                </text>
                <text
                  x={x}
                  y={44}
                  textAnchor="middle"
                  fill={
                    isDomainFiltered || isActiveColumn ? inkPrimary : inkSecondary
                  }
                  fontSize="10.5"
                  fontFamily="Pretendard, Inter, sans-serif"
                >
                  {domain.shortEn}
                </text>
                {/* Bottom Coordinate Index */}
                <text
                  x={x}
                  y={408}
                  textAnchor="middle"
                  fill={inkMuted}
                  fontSize="9"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                >
                  COL·{domain.code}
                </text>
              </g>
            );
          })}

          {/* 3 Horizontal Hobby Tracks with Distinct Graphical 2D Line Motifs */}
          {tracks.map(({hobby, y, startX, endX, waveformPathD}) => {
            const isHobbyFiltered = filter.hobbyId === hobby.id;
            const isHobbyDimmed =
              filter.hobbyId !== null && filter.hobbyId !== hobby.id;
            const isActiveRow = activeNode.hobbyId === hobby.id;

            return (
              <g
                key={hobby.id}
                style={{
                  opacity: isHobbyDimmed ? 0.24 : 1,
                  transition: 'opacity 220ms ease',
                }}
              >
                {/* Row 0: Subtle Acoustic Waveform Track */}
                {hobby.rowIndex === 0 && (
                  <>
                    <path
                      d={waveformPathD}
                      fill="none"
                      stroke={isActiveRow || isHobbyFiltered ? brass : hairlineStrong}
                      strokeWidth="1"
                      opacity={isActiveRow || isHobbyFiltered ? 0.42 : 0.28}
                    />
                    <line
                      x1={startX}
                      y1={y}
                      x2={endX}
                      y2={y}
                      stroke={isActiveRow || isHobbyFiltered ? brass : hairlineStrong}
                      strokeWidth={isHobbyFiltered ? '1.3' : '0.9'}
                      opacity={isActiveRow || isHobbyFiltered ? 0.6 : 0.45}
                    />
                  </>
                )}

                {/* Row 1: Architectural Stepped Coordinate Rail */}
                {hobby.rowIndex === 1 && (
                  <>
                    <line
                      x1={startX}
                      y1={y}
                      x2={endX}
                      y2={y}
                      stroke={isActiveRow || isHobbyFiltered ? brass : hairlineStrong}
                      strokeWidth={isHobbyFiltered ? '1.3' : '0.95'}
                      opacity={isActiveRow || isHobbyFiltered ? 0.65 : 0.48}
                    />
                    {/* Fine calibration ruler ticks */}
                    {[200, 270, 310, 350, 430, 470, 510, 588, 628, 668, 738].map(
                      (tickX) => (
                        <line
                          key={tickX}
                          x1={tickX}
                          y1={y - 4.5}
                          x2={tickX}
                          y2={y + 4.5}
                          stroke={
                            isActiveRow || isHobbyFiltered ? brass : hairlineStrong
                          }
                          strokeWidth="0.85"
                          opacity="0.45"
                        />
                      )
                    )}
                  </>
                )}

                {/* Row 2: Editorial Cadence Dashed Horizon Track */}
                {hobby.rowIndex === 2 && (
                  <>
                    <line
                      x1={startX}
                      y1={y}
                      x2={endX}
                      y2={y}
                      stroke={isActiveRow || isHobbyFiltered ? brass : hairlineStrong}
                      strokeWidth={isHobbyFiltered ? '1.3' : '0.95'}
                      strokeDasharray="6 4"
                      opacity={isActiveRow || isHobbyFiltered ? 0.68 : 0.5}
                    />
                    <line
                      x1={startX}
                      y1={y + 7}
                      x2={endX}
                      y2={y + 7}
                      stroke={hairline}
                      strokeWidth="0.7"
                      opacity="0.7"
                    />
                  </>
                )}

                {/* Left Axis Hobby Label */}
                <text
                  x={22}
                  y={y - 6}
                  fill={isHobbyFiltered || isActiveRow ? brass : inkMuted}
                  fontSize="12"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontStyle="italic"
                  fontWeight="600"
                >
                  {hobby.code}
                </text>
                <text
                  x={44}
                  y={y - 6}
                  fill={isHobbyFiltered || isActiveRow ? inkPrimary : inkSecondary}
                  fontSize="11.5"
                  fontFamily="Pretendard, Inter, sans-serif"
                  fontWeight={isHobbyFiltered || isActiveRow ? '600' : '500'}
                >
                  {hobby.labelEn}
                </text>
                <text
                  x={44}
                  y={y + 11}
                  fill={inkMuted}
                  fontSize="10"
                  fontFamily="Pretendard, Inter, sans-serif"
                >
                  {hobby.labelKo}
                </text>
              </g>
            );
          })}

          {/* Curved 2D Bezier Connection Arcs from Active Node to Orthogonal Peers */}
          <g>
            {arcs.map((arc) => {
              const peerPoint = points.find((p) => p.node.id === arc.toId);
              const arcFiltered =
                peerPoint &&
                isIntersectionActiveByFilter(peerPoint.node, filter) &&
                isIntersectionActiveByFilter(activeNode, filter);

              const strokeColor = arc.axis === 'hobby' ? brass : inkSecondary;
              const targetOpacity = arcFiltered
                ? arc.axis === 'hobby'
                  ? 0.78
                  : 0.42
                : 0.14;

              return (
                <motion.path
                  key={arc.id}
                  d={arc.pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={arc.axis === 'hobby' ? 1.45 : 1.1}
                  strokeDasharray={arc.axis === 'domain' ? '4 4' : undefined}
                  initial={{pathLength: 0, opacity: 0}}
                  animate={{pathLength: 1, opacity: targetOpacity}}
                  transition={{duration: 0.45, ease: EASE_OUT_EXPO}}
                />
              );
            })}
          </g>

          {/* Active Crosshair Datum Lines */}
          <g opacity="0.45">
            <line
              x1={180}
              y1={activePoint.y}
              x2={752}
              y2={activePoint.y}
              stroke={brass}
              strokeWidth="0.75"
              strokeDasharray="2 5"
            />
            <line
              x1={activePoint.x}
              y1={58}
              x2={activePoint.x}
              y2={390}
              stroke={brass}
              strokeWidth="0.75"
              strokeDasharray="2 5"
            />
          </g>

          {/* 12 Distinct Architectural 2D Node Glyphs */}
          {points.map(({node, x, y}) => (
            <NodeGlyph
              key={node.id}
              node={node}
              x={x}
              y={y}
              isSelected={node.id === selectedNode.id}
              isHovered={node.id === hoveredNodeId}
              isPeer={peerIds.has(node.id)}
              isFilteredIn={isIntersectionActiveByFilter(node, filter)}
              theme={theme}
            />
          ))}
        </svg>

        {/* Interactive Overlay Buttons for Left Hobby Track Filters */}
        {tracks.map(({hobby, y}) => {
          const topPct = (y / ATLAS_2D_VIEWBOX.height) * 100;
          const isFiltered = filter.hobbyId === hobby.id;
          return (
            <button
              key={`track-btn-${hobby.id}`}
              type="button"
              aria-pressed={isFiltered}
              aria-label={`Filter Hobby ${hobby.code} ${hobby.labelEn}`}
              onClick={() => onToggleHobby(hobby.id)}
              style={{
                top: `${topPct}%`,
                left: '1.8%',
                width: '20.5%',
                height: '13%',
                transform: 'translateY(-50%)',
              }}
              className="absolute cursor-pointer rounded-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
            />
          );
        })}

        {/* Interactive Overlay Buttons for Top Domain Column Headers */}
        {meridians.map(({domain, x}) => {
          const leftPct = (x / ATLAS_2D_VIEWBOX.width) * 100;
          const isFiltered = filter.domainId === domain.id;
          return (
            <button
              key={`domain-btn-${domain.id}`}
              type="button"
              aria-pressed={isFiltered}
              aria-label={`Filter Domain ${domain.code} ${domain.shortEn}`}
              onClick={() => onToggleDomain(domain.id)}
              style={{
                left: `${leftPct}%`,
                top: '2%',
                width: '17%',
                height: '11%',
                transform: 'translateX(-50%)',
              }}
              className="absolute cursor-pointer rounded-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
            />
          );
        })}

        {/* Accessible Native Buttons Aligned Over Each of the 12 2D Matrix Nodes */}
        {points.map(({node, leftPercent, topPercent}) => {
          const isSelected = node.id === selectedNode.id;
          return (
            <button
              key={`node-btn-${node.id}`}
              type="button"
              data-atlas-node={node.id}
              aria-pressed={isSelected}
              aria-label={`${node.coordinate} ${node.titleKo}`}
              onClick={() => onSelectNode(node.id)}
              onMouseEnter={() => onHoverNode(node.id)}
              onMouseLeave={() => onHoverNode(null)}
              onFocus={() => onHoverNode(node.id)}
              onBlur={() => onHoverNode(null)}
              onKeyDown={(e) => handleNodeKeyDown(e, node)}
              style={{
                left: `${leftPercent}%`,
                top: `${topPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute h-12 w-12 cursor-pointer rounded-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
            />
          );
        })}
      </div>

      {/* Bottom Typographic Legend & Interaction Cue */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t hairline-border px-4 py-2 text-[11px] font-mono-tabular text-ink-muted">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>◇ 01 Rhythm</span>
          <span aria-hidden="true">·</span>
          <span>◫ 02 Strategy</span>
          <span aria-hidden="true">·</span>
          <span>⌶ 03 Walking</span>
        </div>
        <span>Click node or use arrow keys</span>
      </div>
    </div>
  );
}
