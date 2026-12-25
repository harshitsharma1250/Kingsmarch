import { TERRAIN_FILL } from '../../constants';
import type { World } from '../../types';

/** Key to the terrain colours and empire border colours. */
export default function Legend({ world }: { world: World }) {
  const terrains = [...new Set(world.regions.map((r) => r.terrain))];
  return (
    <div className="legend" aria-label="Map legend">
      <div className="legend-row">
        {terrains.map((t) => (
          <span key={t}>
            <i style={{ background: TERRAIN_FILL[t] }} />
            {t}
          </span>
        ))}
      </div>
      <div className="legend-row">
        {world.empires.map((e) => (
          <span key={e.id}>
            <i className="border" style={{ borderColor: e.color }} />
            {e.name}
          </span>
        ))}
      </div>
    </div>
  );
}
