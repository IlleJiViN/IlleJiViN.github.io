'use client';

import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ROOT_ID } from './graph-motion';
import { edgePath, initialSize, useWorkspaceMotion } from './useWorkspaceMotion';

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

function isArea(value?: string): value is Area {
  return value !== undefined && Object.hasOwn(areas, value);
}

function markerId(target: EventTarget | null) {
  return target instanceof Element ? target.closest<SVGGraphicsElement>('[data-node-id]')?.dataset.nodeId ?? null : null;
}

function nodeRadius(degree: number) {
  return Math.min(12, 6 + 1.85 * Math.sqrt(degree));
}

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const prefersMotion = () => !window.matchMedia(motionQuery).matches;
const serverMotion = () => false;

function WorkspaceMap({ graph, active, setActive, playing, onInspect }: {
  playing: boolean;
  graph: Graph;
  active: Area | null;
  setActive: (next: Area | null) => void;
  onInspect: (id: string | null) => void;
}) {
  const { svgRef, initial } = useWorkspaceMotion(graph, playing);
  const positions = initial.nodes;
  const center = positions.get(ROOT_ID)!;
  const edges = useMemo(() => [
    ...graph.nodes.filter(node => node.kind === 'scope' || node.kind === 'area').map(node => ({ source: ROOT_ID, target: node.id })),
    ...graph.edges,
  ], [graph]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [keyboardFocus, setKeyboardFocus] = useState<string | null>(null);
  const inspected = keyboardFocus ?? hovered;
  function inspectPointer(id: string | null) {
    setHovered(id);
    onInspect(id);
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
        if (event.pointerType !== 'touch') inspectPointer(markerId(event.target));
      }}
      onPointerMove={event => {
        if (keyboardFocus && event.pointerType !== 'touch') {
          setKeyboardFocus(null);
          inspectPointer(markerId(event.target));
        }
      }}
      onPointerLeave={() => {
        setHovered(null);
        onInspect(keyboardFocus);
      }}
      onPointerCancel={() => inspectPointer(null)}
      onPointerDown={event => {
        setKeyboardFocus(null);
        if (event.pointerType === 'touch') inspectPointer(null);
      }}
      onFocus={event => {
        if (event.target.matches(':focus-visible')) {
          const id = markerId(event.target);
          setKeyboardFocus(id);
          onInspect(id);
        }
      }}
      onBlur={() => {
        setKeyboardFocus(null);
        onInspect(hovered);
      }}>
      <title id="workspace-map-title">프로젝트 연결 지도</title>
      <g aria-hidden="true">
        {edges.map(({ source, target }) => {
          const start = positions.get(source);
          const end = positions.get(target);
          if (!start || !end) return null;
          const trunk = source === ROOT_ID;
          const context = !trunk && !source.startsWith('area:') && !target.startsWith('area:');
          const bend = trunk ? .04 : context ? -.08 : .045;
          const incident = source === inspected || target === inspected;
          const muted = inspected ? !incident : !focusedIds.has(source) || !focusedIds.has(target);
          return <path key={`${source}/${target}`} className={`workspace-edge${trunk ? ' workspace-edge-trunk' : context ? ' workspace-edge-context' : ''}`}
            data-from={source} data-to={target} data-bend={bend} data-muted={muted} data-emphasized={incident}
            d={edgePath(start, end, bend)} />;
        })}
      </g>
      <g className="workspace-origin" data-node-id={ROOT_ID} data-muted={!focusedIds.has(ROOT_ID)} data-inspected={inspected === ROOT_ID}
        aria-label="illejivin" tabIndex={0} transform={`translate(${center.x} ${center.y})`}>
        <circle className="workspace-node-hit" r="22" />
        <circle r={nodeRadius(center.degree)} />
        <text y={nodeRadius(center.degree) + 16}>illejivin</text>
      </g>
      {graph.nodes.map(node => {
        const position = positions.get(node.id);
        if (!position) return null;
        const radius = nodeRadius(position.degree);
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
          <text y={radius + 15}>{node.title}</text>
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
      {image && (
        // oxlint-disable-next-line next/no-img-element -- Match the reader's published attachments on the static site.
        <img className="workspace-preview-image" src={image.src} alt={image.alt} width={120} height={90}
          decoding="async" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
      )}
    </header>
    {excerpt && <p className="workspace-preview-excerpt">{excerpt}</p>}
    <a className="workspace-preview-link" href={node.href}>글 읽기 <ArrowUpRight size="1em" aria-hidden="true" /></a>
  </article>;
}

export default function WorkspaceHome({ graph }: { graph: Graph }) {
  const [active, setActive] = useState<Area | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [rememberedId, setRememberedId] = useState<string | null>(null);
  const motionPreference = useSyncExternalStore(subscribeMotionPreference, prefersMotion, serverMotion);
  const [playback, setPlayback] = useState<boolean | null>(null);
  const playing = playback ?? motionPreference;
  const publicNodes = graph.nodes.filter(node => node.kind === 'public' && (!active || node.area === active));
  const graphAreas = graph.nodes.filter(node => node.kind === 'area' && isArea(node.area));
  const inspectedNode = graph.nodes.find(node => node.id === inspectedId);
  const highlightedArticle = inspectedNode?.kind === 'public' ? inspectedNode : undefined;
  const preview = highlightedArticle ?? publicNodes.find(node => node.id === rememberedId) ?? publicNodes[0];
  function inspect(id: string | null) {
    setInspectedId(id);
    if (id && graph.nodes.some(node => node.id === id && node.kind === 'public')) setRememberedId(id);
  }

  const showContext = inspectedId !== null && !highlightedArticle;
  const contextArticles = showContext ? publicNodes.filter(node => inspectedId === ROOT_ID || graph.edges.some(edge =>
    (edge.source === inspectedId && edge.target === node.id) || (edge.target === inspectedId && edge.source === node.id))) : publicNodes;

  useEffect(() => {
    const { search, hash } = window.location;
    const params = new URLSearchParams(search);
    if (['post', 'project', 'q', 'tab'].some(key => params.has(key))) {
      window.location.replace(`/blog/${search}${hash}`);
    }
  }, []);

  return (
    <section className="workspace-home" aria-labelledby="workspace-title">
      <header className="workspace-intro">
        <section>
          <Heading level={1} id="workspace-title" className="workspace-title" weight="normal">Workspace</Heading>
          <p className="workspace-lede">프로젝트를 따라 글을 읽는 작업 지도.</p>
        </section>
        <Button label="전체 글 보기" href="/blog/" variant="ghost" icon={<ArrowUpRight size="1em" />} />
      </header>

      <section className="workspace-board" aria-label="프로젝트 지도와 미리보기">
        <figure className="workspace-figure">
          <nav className="workspace-filters" aria-label="분야 선택">
            <Button label="전체" size="sm" variant="ghost" aria-pressed={active === null} onClick={() => setActive(null)} />
            {graphAreas.map(node => {
              const area = node.area;
              if (!isArea(area)) return null;
              return <Button key={area} label={node.title} size="sm" variant="ghost" aria-pressed={active === area} onClick={() => setActive(active === area ? null : area)} />;
            })}
          </nav>
          <section className="workspace-canvas" aria-label="그래프">
            <WorkspaceMap graph={graph} active={active} setActive={setActive} playing={playing} onInspect={inspect} />
          </section>
          <figcaption className="workspace-legend">
            <small data-legend="public">공개 글</small>
            <small data-legend="private">비공개 분야</small>
            <Button className="workspace-playback" size="sm" variant="ghost" label={playing ? '움직임 멈추기' : '움직임 켜기'}
              icon={playing ? <Pause size="1em" /> : <Play size="1em" />} onClick={() => setPlayback(!playing)} />
          </figcaption>
        </figure>

        <aside className="workspace-index" aria-labelledby="workspace-index-title">
          <header className="workspace-index-header">
            <Heading level={2} id="workspace-index-title" className="workspace-index-title" weight="normal">미리보기</Heading>
          </header>
          <section className="workspace-preview-panel" aria-live="polite" aria-atomic="true">
            {showContext ? <section className="workspace-preview-content">
              <Heading level={3} className="workspace-preview-title" weight="normal">{inspectedNode?.title ?? ROOT_ID}</Heading>
              <p className="workspace-preview-excerpt">{inspectedNode?.kind === 'private' ?
                '이 분야의 비공개 작업을 묶어 표시해요.' : contextArticles.length === 0 ? '연결된 공개 글이 없어요.' : '연결된 공개 글'}</p>
            </section> : preview ? <ArticlePreview key={preview.id} node={preview} /> :
              <p className="workspace-preview-excerpt">이 분야에 연결된 공개 글이 없어요.</p>}
          </section>
          {contextArticles.length > 0 && <nav className="workspace-articles" aria-label={showContext ? '연결된 공개 글' : '공개 글'}>
            {contextArticles.map(node => <a key={node.id} href={node.href} className="workspace-article"
              data-current={!showContext && node.id === preview?.id} onPointerEnter={event => {
                if (event.pointerType !== 'touch') setRememberedId(node.id);
              }} onFocus={() => setRememberedId(node.id)}>
                {node.title}
                <ArrowUpRight size="1em" aria-hidden="true" />
              </a>)}
          </nav>}
        </aside>
      </section>
    </section>
  );
}
