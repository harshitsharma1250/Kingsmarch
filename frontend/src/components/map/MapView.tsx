import { useViewport } from '../../hooks/useViewport';
import type { Selection, StructureType, World } from '../../types';
import { pts } from '../../utils/geometry';
import ArmyMarker from './ArmyMarker';
import DecorLayer from './DecorLayer';
import Legend from './Legend';
import MovementPaths from './MovementPaths';
import RegionLayer from './RegionLayer';
import RegionOverlay from './RegionOverlay';
import StructureMarker from './StructureMarker';
import ZoomControls from './ZoomControls';

interface Props {
  world: World;
  selection: Selection | null;
  empireId: string;
  placing: StructureType | null;
  onSelect: (sel: Selection | null) => void;
  onPlace: (x: number, y: number) => void;
}

export default function MapView({ world, selection, empireId, placing, onSelect, onPlace }: Props) {
  const handleTap = (target: Element, point: { x: number; y: number }) => {
    if (placing) {
      onPlace(point.x, point.y);
      return;
    }
    const hit = target.closest('[data-kind]');
    if (hit) onSelect({ kind: hit.getAttribute('data-kind') as Selection['kind'], id: hit.getAttribute('data-id')! });
    else onSelect(null);
  };

  const { wrapRef, svgRef, size, view, dragging, onPointerDown, zoomBy, fitToScreen } = useViewport(
    world.map.width,
    world.map.height,
    handleTap,
  );

  const k = view.k;
  const colors = new Map(world.empires.map((e) => [e.id, e.color]));
  const colorOf = (id: string) => colors.get(id) ?? '#777';

  // Idle armies sharing a spot are laid out side by side.
  const slots = new Map<string, number>();
  const armyMarkers = world.armies.map((army) => {
    if (army.status === 'moving') return { army, dx: 0, dy: -18 };
    const key = army.structure_id ?? `region:${army.region_id}`;
    const idx = slots.get(key) ?? 0;
    slots.set(key, idx + 1);
    return { army, dx: (army.structure_id ? 28 : 0) + idx * 46, dy: army.structure_id ? -24 : -18 };
  });

  const cls = ['map-svg', dragging ? 'dragging' : '', placing ? 'placing' : ''].join(' ');
  const selectedOf = (kind: Selection['kind']) => (selection?.kind === kind ? selection.id : null);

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
          <RegionLayer regions={world.regions} colorOf={colorOf} />
          <DecorLayer decor={world.decor} />
          <RegionOverlay
            regions={world.regions}
            colorOf={colorOf}
            k={k}
            selectedId={selectedOf('region')}
            placingFor={placing ? empireId : null}
          />
          <MovementPaths armies={world.armies} colorOf={colorOf} k={k} />
          {world.structures.map((s) => (
            <StructureMarker key={s.id} structure={s} color={colorOf(s.empire_id)} k={k} selected={selectedOf('structure') === s.id} />
          ))}
          {armyMarkers.map(({ army, dx, dy }) => (
            <ArmyMarker
              key={army.id}
              army={army}
              color={colorOf(army.empire_id)}
              k={k}
              selected={selectedOf('army') === army.id}
              dx={dx}
              dy={dy}
            />
          ))}
        </g>
      </svg>
      <Legend world={world} />
      <ZoomControls onZoomIn={() => zoomBy(1.3)} onZoomOut={() => zoomBy(1 / 1.3)} onFit={fitToScreen} />
    </div>
  );
}
