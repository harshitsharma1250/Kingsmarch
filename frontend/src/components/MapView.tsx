import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Point, Selection, StructureType, World } from '../types';

const TERRAIN_FILL: Record<string, string> = {
  plains: '#d3dca4',
  mountains: '#bfb5a2',
  forest: '#98b57f',
  river: '#aecaa3',
};

interface View {
  x: number;
  y: number;
  k: number;
}

interface Props {
  world: World;
  selection: Selection | null;
  empireId: string;
  placing: StructureType | null;
  onSelect: (sel: Selection | null) => void;
  onPlace: (x: number, y: number) => void;
}

const pts = (poly: Point[]) => poly.map((p) => p.join(',')).join(' ');

// Smooth a polyline through quadratic curves between segment midpoints.
function smoothPath(points: Point[]): string {
  if (points.length < 3) return `M${points.map((p) => p.join(' ')).join(' L')}`;
  const mid = (a: Point, b: Point) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  let d = `M${points[0].join(' ')} L${mid(points[0], points[1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    d += ` Q${points[i].join(' ')} ${mid(points[i], points[i + 1])}`;
  }
  return `${d} L${points[points.length - 1].join(' ')}`;
}

function StructureIcon({ typeId, color }: { typeId: string; color: string }) {
  const w = typeId === 'grand_fortress' ? 17 : typeId === 'stone_castle' ? 13 : 10;
  const h = w * 1.1;
  const wall = '#7a7066';
  return (
    <g stroke={color} strokeWidth={2.5} strokeLinejoin="round">
      {typeId === 'palisade_fort' ? (
        <>
          <rect x={-w} y={-h / 2} width={2 * w} height={h} fill={wall} />
          {[-w * 0.6, 0, w * 0.6].map((x) => (
            <path key={x} d={`M${x - 3} ${-h / 2} L${x} ${-h / 2 - 6} L${x + 3} ${-h / 2} Z`} fill={wall} />
          ))}
        </>
      ) : (
        <>
          {typeId === 'grand_fortress' && (
            <>
              <rect x={-w - 3} y={-h / 2 - 8} width={7} height={h + 8} fill={wall} />
              <rect x={w - 4} y={-h / 2 - 8} width={7} height={h + 8} fill={wall} />
            </>
          )}
          <rect x={-w} y={-h / 2} width={2 * w} height={h} fill={wall} />
          {[-w, -w * 0.25, w * 0.5].map((x) => (
            <rect key={x} x={x} y={-h / 2 - 5} width={w * 0.5} height={5} fill={wall} />
          ))}
        </>
      )}
      <rect x={-3} y={h / 2 - 7} width={6} height={7} fill="#2d2924" stroke="none" />
    </g>
  );
}

export default function MapView({ world, selection, empireId, placing, onSelect, onPlace }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [dragging, setDragging] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;
  const limits = useRef({ min: 0.3, max: 6 });
  const fitted = useRef(false);
  const { width: mapW, height: mapH } = world.map;

  const fit = useCallback(
    (w: number, h: number) => {
      const k = Math.min(w / mapW, h / mapH) * 0.96;
      limits.current = { min: k * 0.7, max: k * 8 };
      setView({ k, x: (w - mapW * k) / 2, y: (h - mapH * k) / 2 });
    },
    [mapW, mapH],
  );

  useLayoutEffect(() => {
    const el = wrapRef.current!;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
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

  // Wheel listener must be non-passive so the page does not scroll while zooming.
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
      if (placing) {
        const rect = svgRef.current!.getBoundingClientRect();
        const v = viewRef.current;
        onPlace((ev.clientX - rect.left - v.x) / v.k, (ev.clientY - rect.top - v.y) / v.k);
        return;
      }
      const hit = target.closest('[data-kind]');
      if (hit) onSelect({ kind: hit.getAttribute('data-kind') as Selection['kind'], id: hit.getAttribute('data-id')! });
      else onSelect(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const k = view.k;
  const empires = new Map(world.empires.map((e) => [e.id, e]));
  const colorOf = (id: string) => empires.get(id)?.color ?? '#777';
  const typeOf = (id: string) => world.structure_types.find((t) => t.id === id);

  // Stack idle armies sharing a spot side by side.
  const slots = new Map<string, number>();
  const armyMarkers = world.armies.map((a) => {
    if (a.status === 'moving') return { army: a, dx: 0, dy: -18 };
    const key = a.structure_id ?? `region:${a.region_id}`;
    const idx = slots.get(key) ?? 0;
    slots.set(key, idx + 1);
    return { army: a, dx: (a.structure_id ? 28 : 0) + idx * 46, dy: a.structure_id ? -24 : -18 };
  });

  const cls = ['map-svg', dragging ? 'dragging' : '', placing ? 'placing' : ''].join(' ');

  return (
    <div className="map-wrap" ref={wrapRef}>
      <svg ref={svgRef} className={cls} width={size.w} height={size.h} onPointerDown={onPointerDown}>
        <defs>
          {world.regions.map((r) => (
            <clipPath id={`clip-${r.id}`} key={r.id}>
              <polygon points={pts(r.polygon)} />
            </clipPath>
          ))}
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${k})`}>
          {/* terrain */}
          {world.regions.map((r) => (
            <polygon
              key={r.id}
              points={pts(r.polygon)}
              fill={TERRAIN_FILL[r.terrain]}
              data-kind="region"
              data-id={r.id}
            />
          ))}
          {world.regions.map((r) => (
            <polygon key={`tint-${r.id}`} points={pts(r.polygon)} fill={colorOf(r.empire_id)} fillOpacity={0.14} pointerEvents="none" />
          ))}

          {/* rivers and glyphs */}
          <g pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {world.decor.rivers.map((r) => (
              <g key={r.id}>
                <path d={smoothPath(r.points)} stroke="#6f9fba" strokeWidth={11} />
                <path d={smoothPath(r.points)} stroke="#a2cadc" strokeWidth={5} />
              </g>
            ))}
          </g>
          <g pointerEvents="none">
            {world.decor.glyphs.map((g, i) =>
              g.kind === 'peak' ? (
                <g key={i} transform={`translate(${g.x} ${g.y}) scale(${g.s})`}>
                  <path d="M-11 7 L0 -12 L11 7 Z" fill="#8d8473" />
                  <path d="M0 -12 L11 7 L3 7 Z" fill="#756d5f" />
                  <path d="M-3.5 -5 L0 -12 L3.5 -5 L1 -6.5 L-1 -4.5 Z" fill="#f3f0e9" />
                </g>
              ) : (
                <g key={i} transform={`translate(${g.x} ${g.y}) scale(${g.s})`}>
                  <rect x={-1.2} y={1} width={2.4} height={5} fill="#5b4632" />
                  <circle cy={-3} r={7} fill="#4c7a43" />
                  <circle cx={-2} cy={-5} r={3} fill="#5f8f55" />
                </g>
              ),
            )}
          </g>

          {/* territory borders, drawn inside each region so both empires show on a shared edge */}
          {world.regions.map((r) => (
            <polygon
              key={`border-${r.id}`}
              points={pts(r.polygon)}
              fill="none"
              stroke={colorOf(r.empire_id)}
              strokeWidth={10}
              clipPath={`url(#clip-${r.id})`}
              pointerEvents="none"
            />
          ))}

          {/* dim land that cannot receive structures while placing */}
          {placing &&
            world.regions
              .filter((r) => r.empire_id !== empireId)
              .map((r) => (
                <polygon key={`dim-${r.id}`} points={pts(r.polygon)} fill="#1c2420" fillOpacity={0.32} pointerEvents="none" />
              ))}

          {selection?.kind === 'region' &&
            world.regions
              .filter((r) => r.id === selection.id)
              .map((r) => (
                <polygon
                  key="sel-region"
                  points={pts(r.polygon)}
                  fill="none"
                  stroke="#1f1f1a"
                  strokeWidth={3 / k}
                  strokeDasharray={`${8 / k} ${5 / k}`}
                  clipPath={`url(#clip-${r.id})`}
                  pointerEvents="none"
                />
              ))}

          {/* region names */}
          <g pointerEvents="none" textAnchor="middle">
            {world.regions.map((r) => (
              <g key={`label-${r.id}`} transform={`translate(${r.label[0]} ${r.label[1]})`}>
                <text className="region-label">{r.name}</text>
                <text className="region-sub" y={20}>
                  {r.terrain}
                </text>
              </g>
            ))}
          </g>

          {/* movement lines */}
          {world.armies
            .filter((a) => a.status === 'moving' && a.destination)
            .map((a) => (
              <g key={`path-${a.id}`} pointerEvents="none">
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={a.destination![0]}
                  y2={a.destination![1]}
                  stroke={colorOf(a.empire_id)}
                  strokeWidth={2.5 / k}
                  strokeDasharray={`${7 / k} ${5 / k}`}
                />
                <circle cx={a.destination![0]} cy={a.destination![1]} r={7 / k} fill="none" stroke={colorOf(a.empire_id)} strokeWidth={2.5 / k} />
              </g>
            ))}

          {/* structures */}
          {world.structures.map((s) => {
            const selected = selection?.kind === 'structure' && selection.id === s.id;
            return (
              <g key={s.id} transform={`translate(${s.x} ${s.y}) scale(${1 / k})`} data-kind="structure" data-id={s.id} className="marker">
                {selected && <circle r={28} fill="#fff" fillOpacity={0.35} stroke="#1f1f1a" strokeWidth={2} strokeDasharray="5 3" />}
                <StructureIcon typeId={s.type_id} color={colorOf(s.empire_id)} />
                <text className="marker-label" y={typeOf(s.type_id)?.id === 'grand_fortress' ? 30 : 25}>
                  {s.name}
                </text>
              </g>
            );
          })}

          {/* armies */}
          {armyMarkers.map(({ army: a, dx, dy }) => {
            const selected = selection?.kind === 'army' && selection.id === a.id;
            return (
              <g
                key={a.id}
                transform={`translate(${a.x} ${a.y}) scale(${1 / k}) translate(${dx} ${dy})`}
                data-kind="army"
                data-id={a.id}
                className="marker"
              >
                <rect
                  x={-20}
                  y={-10}
                  width={40}
                  height={20}
                  rx={10}
                  fill={colorOf(a.empire_id)}
                  stroke={selected ? '#ffd84d' : '#fff'}
                  strokeWidth={selected ? 3.5 : 2}
                  strokeDasharray={a.status === 'moving' ? '4 2' : undefined}
                />
                <text className="army-count" y={4.5}>
                  {a.total}
                </text>
                {selected && (
                  <text className="marker-label" y={26}>
                    {a.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <div className="zoom-controls">
        <button title="Zoom in" onClick={() => zoomAt(size.w / 2, size.h / 2, 1.3)}>
          +
        </button>
        <button title="Zoom out" onClick={() => zoomAt(size.w / 2, size.h / 2, 1 / 1.3)}>
          −
        </button>
        <button title="Fit map" onClick={() => fit(size.w, size.h)}>
          ⤢
        </button>
      </div>
    </div>
  );
}
