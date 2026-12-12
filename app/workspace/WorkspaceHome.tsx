'use client';

import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { ArrowDown, Focus, Pause, Play } from 'lucide-react';
import BlogHeader from '../BlogHeader';
import FieldArtwork from './FieldArtwork';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ROOT_ID } from './graph-motion';
import { edgePath, initialSize, useWorkspaceMotion } from './useWorkspaceMotion';
import WorkspaceFields, { workspaceSectionId } from './WorkspaceFields';

const areas = { research: '연구', dev: '개발', activity: '활동', system: '시스템' } as const;
type Area = keyof typeof areas;
type Node = {
  id: string;
  title: string;
  kind: string;
  area?: string;
  scopes?: string[];
  description?: string;
  href?: string;
  preview?: { title: string; excerpt?: string; image?: { src: string; alt: string } };
};
type Graph = { nodes: Node[]; edges: { source: string; target: string }[] };
type Inspection = { id: string; source: 'pointer' | 'keyboard'; below: boolean };

function isArea(value?: string): value is Area {
  return value !== undefined && Object.hasOwn(areas, value);
}

function nodeRadius(degree: number) {
  return Math.min(12, 3.6 + 2.4 * Math.sqrt(degree));
}

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const prefersMotion = () => !window.matchMedia(motionQuery).matches;
const serverMotion = () => false;

function WorkspaceMap({ graph, active, setActive, playing, inspection, setInspection }: {
  playing: boolean;
  graph: Graph;
  active: Area | null;
  setActive: (next: Area | null) => void;
  inspection: Inspection | null;
  setInspection: (inspection: Inspection | null) => void;
}) {
  const { svgRef, initial } = useWorkspaceMotion(graph, playing);
  const positions = initial.nodes;
  const center = positions.get(ROOT_ID)!;
  const edges = useMemo(() => [
    ...graph.nodes.filter(node => node.kind === 'scope' || node.kind === 'area').map(node => ({ source: ROOT_ID, target: node.id })),
    ...graph.edges,
  ], [graph]);
  const inspected = inspection?.id;
  function inspectTarget(target: EventTarget | null, source: Inspection['source']) {
    const marker = target instanceof Element ? target.closest<SVGGraphicsElement>('[data-node-id]') : null;
    const id = marker?.dataset.nodeId;
    if (id === inspected && source === inspection?.source) return;
    if (!marker || !id || !svgRef.current) return setInspection(null);
    // Prefer the top right. In a crowded corner, protect the selected node
    // first and then its direct neighbors, without moving the canvas.
    const box = svgRef.current.getBoundingClientRect();
    const related = new Set(edges.flatMap(edge =>
      edge.source === id ? [edge.target] : edge.target === id ? [edge.source] : []));
    let balance = 0;
    for (const element of svgRef.current.querySelectorAll<SVGGraphicsElement>('[data-node-id]')) {
      const key = element.dataset.nodeId!;
      if (key !== id && !related.has(key)) continue;
      const point = element.getBoundingClientRect();
      if (point.right < box.right - 376 - box.width * .036) continue;
      const weight = key === id ? related.size + 1 : 1;
      if (point.top < box.top + Math.min(268, box.height / 2)) balance += weight;
      if (point.bottom > box.bottom - Math.min(268, box.height / 2)) balance -= weight;
    }
    const below = balance > 0;
    setInspection({ id, source, below });
  }

  const focusedIds = new Set<string>();
  if (inspected) {
    focusedIds.add(inspected);
    for (const { source, target } of edges) {
      if (source === inspected) focusedIds.add(target);
      if (target === inspected) focusedIds.add(source);
    }
  } else {
    focusedIds.add(ROOT_ID);
    for (const node of graph.nodes) {
      if (!active || node.area === active) focusedIds.add(node.id);
    }
    for (const node of graph.nodes) {
      if (node.kind === 'scope' && graph.edges.some(edge =>
        (edge.source === node.id && focusedIds.has(edge.target)) ||
        (edge.target === node.id && focusedIds.has(edge.source)))) focusedIds.add(node.id);
    }
  }

  return (
    <svg ref={svgRef} className="workspace-map" viewBox={`0 0 ${initialSize.width} ${initialSize.height}`} aria-labelledby="workspace-map-title"
      data-inspecting={Boolean(inspected)}
      onPointerOver={event => {
        if (event.pointerType !== 'touch') inspectTarget(event.target, 'pointer');
      }}
      onPointerMove={event => {
        if (event.pointerType !== 'touch' && inspection?.source === 'keyboard') inspectTarget(event.target, 'pointer');
      }}
      onPointerLeave={() => {
        if (inspection?.source === 'pointer') setInspection(null);
      }}
      onPointerCancel={() => setInspection(null)}
      onPointerDown={event => {
        if (event.pointerType === 'touch') setInspection(null);
      }}
      onFocus={event => {
        if (event.target.matches(':focus-visible')) inspectTarget(event.target, 'keyboard');
      }}
      onBlur={event => {
        if (inspection?.source === 'keyboard' && !event.currentTarget.contains(event.relatedTarget)) setInspection(null);
      }}>
      <title id="workspace-map-title">프로젝트 연결 지도</title>
      <g aria-hidden="true">
        {edges.map(({ source, target }) => {
          const start = positions.get(source);
          const end = positions.get(target);
          if (!start || !end) return null;
          const trunk = source === ROOT_ID;
          const context = !trunk && !source.startsWith('area:') && !target.startsWith('area:');
          const bend = trunk ? .025 : context ? -.075 : .04;
          const incident = source === inspected || target === inspected;
          const muted = inspected ? !incident : !focusedIds.has(source) || !focusedIds.has(target);
          return <path key={`${source}/${target}`} className={`workspace-edge${trunk ? ' workspace-edge-trunk' : context ? ' workspace-edge-context' : ''}`}
            data-from={source} data-to={target} pathLength={100} data-bend={bend} data-muted={muted} data-emphasized={incident}
            d={edgePath(start, end, bend)} />;
        })}
      </g>
      <g className="workspace-origin" data-node-id={ROOT_ID} data-muted={!focusedIds.has(ROOT_ID)} data-inspected={inspected === ROOT_ID}
        aria-label="illejivin" tabIndex={0} transform={`translate(${center.x} ${center.y})`}>
        <circle className="workspace-node-hit" r="22" />
        <circle className="workspace-origin-orbit" r={nodeRadius(center.degree) + 6} />
        <circle className="workspace-node-point" r={nodeRadius(center.degree)} />
        <text y={nodeRadius(center.degree) + 25}>illejivin</text>
      </g>
      {graph.nodes.map(node => {
        const position = positions.get(node.id);
        if (!position) return null;
        const radius = nodeRadius(position.degree) + (node.kind === 'public' ? 1 : 0);
        const details = {
          className: `workspace-node workspace-node-${node.kind}`,
          'data-node-id': node.id,
          transform: `translate(${position.x} ${position.y})`,
          'data-muted': !focusedIds.has(node.id),
          'data-inspected': inspected === node.id,
        };
        const marker = <>
          <circle className="workspace-node-hit" r="22" />
          <circle className="workspace-node-point" r={radius} />
          <text y={radius + 19}>{node.title}</text>
        </>;
        if (node.kind === 'public' && node.href) {
          return <a key={node.id} {...details} href={node.href} aria-label={`${node.title} 글 읽기`}>{marker}</a>;
        }
        if (node.kind === 'area' && isArea(node.area)) {
          const area = node.area;
          const select = () => setActive(active === area ? null : area);
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The vector marker is a keyboard-operable SVG group.
          return <g key={node.id} {...details} role="button" tabIndex={0} aria-label={`${node.title} 분야`} aria-pressed={active === area} onClick={select}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                select();
              }
            }}>{marker}</g>;
        }
        const label = node.kind === 'private' && isArea(node.area) ? `${areas[node.area]} 분야 비공개 작업` : node.title;
        return <g key={node.id} {...details} tabIndex={0} aria-label={label}>
          {node.kind === 'private' && <title>{label}</title>}
          {marker}
        </g>;
      })}
    </svg>
  );
}

function ArticlePreview({ node }: { node: Node }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? undefined : node.preview?.image;
  const title = node.preview?.title ?? node.title;
  const excerpt = node.preview?.excerpt ?? node.description;
  return <article className="workspace-preview-content" data-preview={node.id}>
    <header className="workspace-preview-header">
      <section className="workspace-preview-heading">
        <p className="workspace-preview-project">{node.title}</p>
        <Heading level={3} className="workspace-preview-title" weight="normal">{title}</Heading>
      </section>
      {image ? (
        // oxlint-disable-next-line next/no-img-element -- Match the reader's published attachments on the static site.
        <img className="workspace-preview-image" src={image.src} alt={image.alt} width={120} height={90}
          decoding="async" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
      ) : <figure className="workspace-preview-image"><FieldArtwork title={node.title} /></figure>}
    </header>
    {excerpt && <p className="workspace-preview-excerpt">{excerpt}</p>}
  </article>;
}

export default function WorkspaceHome({ graph }: { graph: Graph }) {
  const [layout, resetLayout] = useState(0);
  const [active, setActive] = useState<Area | null>(null);
  const [scrollArea, setScrollArea] = useState<Area | null>(null);
  const navigation = useRef<HTMLElement>(null);
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const motionPreference = useSyncExternalStore(subscribeMotionPreference, prefersMotion, serverMotion);
  const [playback, setPlayback] = useState<boolean | null>(null);
  const playing = playback ?? motionPreference;
  const graphAreas = useMemo(() => graph.nodes.flatMap(node => node.kind === 'area' && isArea(node.area) ?
    [{ area: node.area, title: node.title }] : []), [graph.nodes]);
  const inspectedId = inspection?.id;
  const inspectedNode = graph.nodes.find(node => node.id === inspectedId);
  const showContext = inspectedId !== undefined && inspectedNode?.kind !== 'public';
  const contextArticles = showContext ? graph.nodes.filter(node => node.kind === 'public' && (inspectedId === ROOT_ID || graph.edges.some(edge =>
    (edge.source === inspectedId && edge.target === node.id) || (edge.target === inspectedId && edge.source === node.id)))) : [];

  useEffect(() => {
    const { search, hash } = window.location;
    const params = new URLSearchParams(search);
    if (['post', 'project', 'q', 'tab'].some(key => params.has(key))) {
      window.location.replace(`/blog/${search}${hash}`);
    }
  }, []);

  useEffect(() => {
    const dismissPreview = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInspection(null);
    };
    window.addEventListener('keydown', dismissPreview);
    return () => window.removeEventListener('keydown', dismissPreview);
  }, []);

  useEffect(() => {
    const nav = navigation.current?.closest('header');
    if (!nav || !graphAreas.length) return;
    const sections = graphAreas.map(({ area }) => ({ area, target: document.getElementById(workspaceSectionId(area))!, stop: 0 }));
    let frame = 0;
    function update() {
      frame = 0;
      const current = sections.findLast(({ stop }) => window.scrollY >= stop - 2);
      setScrollArea(current?.area ?? null);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      // Give every anchor its own reachable scroll position, including short rows
      // near the footer. Native hash navigation and the scroll spy share the stops.
      const bottom = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const gap = Math.min(90, bottom / (sections.length + 1), window.innerHeight * .1);
      const top = nav!.getBoundingClientRect().height;
      let limit = bottom;
      for (const item of [...sections].reverse()) {
        const y = item.target.getBoundingClientRect().top + window.scrollY;
        item.stop = Math.min(y - top, limit);
        item.target.style.setProperty('--anchor-offset', (y - item.stop) + 'px');
        limit = item.stop - gap;
      }
      schedule();
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    for (const { target } of sections) observer.observe(target);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('pageshow', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pageshow', schedule);
    };
  }, [graphAreas]);

  return (
    <section className="workspace-home" aria-labelledby="workspace-title">
      <h1 id="workspace-title" className="sr-only">워크스페이스</h1>
      <BlogHeader>
        <nav className="workspace-filters" aria-label="분야 선택" ref={navigation}>
        <a href="#workspace-top" aria-current={scrollArea === null ? 'location' : undefined} onClick={() => setActive(null)}>전체</a>
        {graphAreas.map(({ area, title }) => <a key={area} href={`#${workspaceSectionId(area)}`}
          aria-current={scrollArea === area ? 'location' : undefined}>{title}</a>)}
        </nav>
      </BlogHeader>
      <section className="workspace-board" aria-label="프로젝트 지도와 미리보기">
        <figure className="workspace-figure">
          <section className="workspace-canvas" aria-label="그래프">
            <WorkspaceMap key={layout} graph={graph} active={active} setActive={setActive} playing={playing}
              inspection={inspection} setInspection={setInspection} />
          </section>
          <figcaption className="workspace-legend">
            <section className="workspace-key" aria-label="노드 범례">
            <small data-legend="scope">소속</small>
            <small data-legend="area">분야</small>
            <small data-legend="public">공개 글</small>
            <small data-legend="private">비공개</small>
            </section>
            {graphAreas[0] && <a className="workspace-scroll-link" href={`#${workspaceSectionId(graphAreas[0].area)}`} aria-label="분야별 보기">
              <small>분야별 보기</small><ArrowDown size="1.1em" aria-hidden="true" />
            </a>}
            <section className="workspace-tools" aria-label="그래프 도구">
              {active && <button className="workspace-clear" type="button" aria-label="분야 선택 해제" onClick={() => setActive(null)}>{areas[active]} ×</button>}
              <Button size="sm" variant="ghost" isIconOnly label="그래프 위치 초기화" tooltip="그래프 위치 초기화" icon={<Focus size="1.2em" />}
                onClick={() => { setActive(null); setInspection(null); resetLayout(value => value + 1); }} />
              <Button className="workspace-playback" size="sm" variant="ghost" isIconOnly label={playing ? '움직임 멈추기' : '움직임 켜기'}
                tooltip={playing ? '움직임 멈추기' : '움직임 켜기'}
                icon={playing ? <Pause size="1.15em" /> : <Play size="1.15em" />} onClick={() => setPlayback(!playing)} />
            </section>
          </figcaption>
        </figure>

        {inspection && <aside key={inspection.id} data-below={inspection.below} className="workspace-preview-panel" aria-labelledby="workspace-index-title" aria-live="polite">
          <Heading level={2} id="workspace-index-title" className="workspace-index-title" weight="normal">미리보기</Heading>
          {showContext ? <section className="workspace-preview-content">
            <Heading level={3} className="workspace-preview-title" weight="normal">{inspectedNode?.title ?? ROOT_ID}</Heading>
            <p className="workspace-preview-excerpt">{inspectedNode?.kind === 'private' ?
              '이 분야의 비공개 작업을 묶어 표시해요.' : contextArticles.length === 0 ? '연결된 공개 글이 없어요.' :
                contextArticles.map(node => node.title).join(' · ')}</p>
          </section> : inspectedNode && <ArticlePreview key={inspectedNode.id} node={inspectedNode} />}
        </aside>}
      </section>
      <WorkspaceFields nodes={graph.nodes} viewing={scrollArea} />
    </section>
  );
}
