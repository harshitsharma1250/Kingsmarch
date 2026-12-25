import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface View {
  x: number;
  y: number;
  k: number;
}

/** Called for a click that was not a drag. `point` is in map coordinates. */
export type TapHandler = (target: Element, point: { x: number; y: number }) => void;

/** Pan, zoom and tap handling for an SVG map that is `mapW` x `mapH` units. */
export function useViewport(mapW: number, mapH: number, onTap: TapHandler) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [dragging, setDragging] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;
  const tapRef = useRef(onTap);
  tapRef.current = onTap;
  const limits = useRef({ min: 0.3, max: 6 });
  const fitted = useRef(false);

  const fit = useCallback(
    (w: number, h: number) => {
      const k = Math.min(w / mapW, h / mapH) * 0.96;
      limits.current = { min: k * 0.7, max: k * 8 };
      setView({ k, x: (w - mapW * k) / 2, y: (h - mapH * k) / 2 });
    },
    [mapW, mapH],
  );

  useLayoutEffect(() => {
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (size.w > 0 && size.h > 0 && !fitted.current) {
      fitted.current = true;
      fit(size.w, size.h);
    }
  }, [size, fit]);

  const zoomAt = useCallback((px: number, py: number, factor: number) => {
    setView((v) => {
      const k = Math.min(limits.current.max, Math.max(limits.current.min, v.k * factor));
      const r = k / v.k;
      return { k, x: px - (px - v.x) * r, y: py - (py - v.y) * r };
    });
  }, []);

  // The wheel listener must be non-passive so the page does not scroll while zooming.
  useEffect(() => {
    const svg = svgRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * 0.0015));
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const start = { sx: e.clientX, sy: e.clientY, vx: viewRef.current.x, vy: viewRef.current.y, moved: false };
    const target = e.target as Element;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.sx;
      const dy = ev.clientY - start.sy;
      if (!start.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        start.moved = true;
        setDragging(true);
      }
      setView((v) => ({ ...v, x: start.vx + dx, y: start.vy + dy }));
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      setDragging(false);
      if (start.moved || ev.type !== 'pointerup') return;
      const rect = svgRef.current!.getBoundingClientRect();
      const v = viewRef.current;
      tapRef.current(target, { x: (ev.clientX - rect.left - v.x) / v.k, y: (ev.clientY - rect.top - v.y) / v.k });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  return {
    wrapRef,
    svgRef,
    size,
    view,
    dragging,
    onPointerDown,
    zoomBy: (factor: number) => zoomAt(size.w / 2, size.h / 2, factor),
    fitToScreen: () => fit(size.w, size.h),
  };
}
