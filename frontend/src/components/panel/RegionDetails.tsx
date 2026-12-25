import type { Empire, Region, Selection, World } from '../../types';
import EntityLink from './EntityLink';
import Swatch from './Swatch';

interface Props {
  world: World;
  region: Region;
  /** The empire currently acting. */
  empire: Empire;
  onSelect: (sel: Selection) => void;
  onEmpire: (id: string) => void;
}

export default function RegionDetails({ world, region, empire, onSelect, onEmpire }: Props) {
  const empireOf = (id: string) => world.empires.find((e) => e.id === id)!;
  const regionById = (id: string) => world.regions.find((r) => r.id === id)!;
  const owner = empireOf(region.empire_id);
  const structures = world.structures.filter((s) => s.region_id === region.id);
  const armies = world.armies.filter((a) => a.region_id === region.id);
  return (
    <section className="card">
      <h3>{region.name}</h3>
      <dl>
        <dt>Terrain</dt>
        <dd className="cap">{region.terrain}</dd>
        <dt>Controlled by</dt>
        <dd>
          <Swatch color={owner.color} /> {owner.name}{' '}
          {owner.id !== empire.id && (
            <button className="link" onClick={() => onEmpire(owner.id)}>
              view empire
            </button>
          )}
        </dd>
        <dt>Borders</dt>
        <dd>
          {region.neighbors.map((n) => (
            <div key={n}>
              <EntityLink to={{ kind: 'region', id: n }} label={regionById(n).name} onSelect={onSelect} />{' '}
              <span className="muted">({empireOf(regionById(n).empire_id).name})</span>
            </div>
          ))}
        </dd>
        <dt>Structures</dt>
        <dd>
          {structures.length === 0 && <span className="muted">None</span>}
          {structures.map((s) => (
            <div key={s.id}>
              <EntityLink to={{ kind: 'structure', id: s.id }} label={s.name} onSelect={onSelect} />
            </div>
          ))}
        </dd>
        <dt>Armies</dt>
        <dd>
          {armies.length === 0 && <span className="muted">None</span>}
          {armies.map((a) => (
            <div key={a.id}>
              <EntityLink to={{ kind: 'army', id: a.id }} label={a.name} onSelect={onSelect} />{' '}
              <span className="muted">({a.total})</span>
            </div>
          ))}
        </dd>
      </dl>
    </section>
  );
}
