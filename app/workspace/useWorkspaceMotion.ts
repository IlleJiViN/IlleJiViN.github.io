import { useEffect, useMemo, useRef } from 'react';
import { createGraphMotion, moveGraphNode, ROOT_ID, stepGraphMotion } from './graph-motion';

type Graph = Parameters<typeof createGraphMotion>[0];
type Point = { x: number; y: number };
type Press = {
  id: string;
  pointerId: number;
  screen: Point;
  offset: Point;
  target: Point | null;
};

export const initialSize = { width: 800, height: 450 };

export function edgePath(a: Point, b: Point, bend: number) {
  const cx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
  const cy = (a.y + b.y) / 2 + (b.x - a.x) * bend;
  return `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}`;
}

export function useWorkspaceMotion(graph: Graph, playing: boolean) {
  const svgRef = useRef<SVGSVGElement>(null);
  const setPlayback = useRef<((enabled: boolean) => void) | null>(null);
  const initial = useMemo(() => createGraphMotion(graph, initialSize.width, initialSize.height), [graph]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const markers = Array.from(svg.querySelectorAll<SVGGraphicsElement>('[data-node-id]'), element => ({
      element, id: element.dataset.nodeId!,
    }));
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>('[data-from]'), element => ({
      element, from: element.dataset.from!, to: element.dataset.to!, bend: Number(element.dataset.bend),
    }));
    let scene = initial;
    let press: Press | null = null;
    let suppressClick = false;
    let visible = true;
    let enabled = false;
    let frame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let firstFrame = true;

    function paint() {
      for (const { element, id } of markers) {
        const p = scene.nodes.get(id);
        if (p) element.setAttribute('transform', `translate(${p.x} ${p.y})`);
      }
      for (const { element, from, to, bend } of paths) {
        const a = scene.nodes.get(from);
        const b = scene.nodes.get(to);
        if (a && b) element.setAttribute('d', edgePath(a, b, bend));
      }
    }

    function animate(now: number) {
      if (firstFrame) {
        firstFrame = false;
        const center = scene.nodes.get(ROOT_ID)!;
        for (const point of scene.points) {
          point.x = center.x + (point.x - center.x) * .85;
          point.y = center.y + (point.y - center.y) * .85;
        }
      }
      const delta = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 0;
      lastTime = now;
      elapsed += delta;
      stepGraphMotion(scene, delta, elapsed, press?.target ? { id: press.id, ...press.target } : null);
      paint();
      frame = requestAnimationFrame(animate);
    }

    function syncPlayback() {
      const shouldRun = enabled && visible && !document.hidden;
      if (shouldRun && !frame) frame = requestAnimationFrame(animate);
      if (!shouldRun) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      }
    }

    let measured = false;
    function resize() {
      const { width, height } = svg!.getBoundingClientRect();
      if (width < 1 || height < 1 || (measured && width === scene.width && height === scene.height)) return;
      measured = true;
      scene = createGraphMotion(graph, width, height);
      svg!.setAttribute('viewBox', `0 0 ${width} ${height}`);
      press = null;
      delete svg!.dataset.dragging;
      paint();
    }

    function coordinates(event: PointerEvent): Point | null {
      const matrix = svg!.getScreenCTM();
      if (!matrix) return null;
      return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    }

    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      const marker = event.target instanceof Element && event.target.closest<SVGGraphicsElement>('[data-node-id]');
      if (!marker || marker.dataset.nodeId === ROOT_ID) return;
      const id = marker.dataset.nodeId!;
      const p = scene.nodes.get(id);
      const start = coordinates(event);
      if (!p || !start) return;
      press = {
        id, pointerId: event.pointerId, screen: { x: event.clientX, y: event.clientY },
        offset: { x: p.x - start.x, y: p.y - start.y }, target: null,
      };
      marker.setPointerCapture(event.pointerId);
    }

    function move(event: PointerEvent) {
      if (!press || event.pointerId !== press.pointerId) return;
      if (!press.target && Math.hypot(event.clientX - press.screen.x, event.clientY - press.screen.y) < 5) return;
      const p = coordinates(event);
      if (!p) return;
      press.target = { x: p.x + press.offset.x, y: p.y + press.offset.y };
      svg!.dataset.dragging = press.id;
      moveGraphNode(scene, press.id, press.target.x, press.target.y);
      paint();
    }

    function release(event: PointerEvent) {
      if (!press || event.pointerId !== press.pointerId) return;
      suppressClick = Boolean(press.target);
      press = null;
      delete svg!.dataset.dragging;
    }

    function click(event: MouseEvent) {
      if (!suppressClick || event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }

    const preventNativeDrag = (event: DragEvent) => event.preventDefault();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(svg);
    resize();
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    visibilityObserver.observe(svg);
    setPlayback.current = value => { enabled = value; syncPlayback(); };
    document.addEventListener('visibilitychange', syncPlayback);
    svg.addEventListener('pointerdown', down);
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', release);
    svg.addEventListener('pointercancel', release);
    svg.addEventListener('lostpointercapture', release);
    svg.addEventListener('dragstart', preventNativeDrag);
    svg.addEventListener('click', click, true);
    return () => {
      cancelAnimationFrame(frame);
      setPlayback.current = null;
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      svg.removeEventListener('pointerdown', down);
      svg.removeEventListener('pointermove', move);
      svg.removeEventListener('pointerup', release);
      svg.removeEventListener('pointercancel', release);
      svg.removeEventListener('lostpointercapture', release);
      svg.removeEventListener('dragstart', preventNativeDrag);
      svg.removeEventListener('click', click, true);
    };
  }, [graph, initial]);

  useEffect(() => { setPlayback.current?.(playing); }, [playing, initial]);
  return { svgRef, initial };
}
