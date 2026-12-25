import type { Empire, Selection, World } from '../../types';
import EntityLink from './EntityLink';
import Swatch from './Swatch';

interface Props {
  world: World;
  empire: Empire;
  onSelect: (sel: Selection) => void;
}

export default function EmpireCard({ world, empire, onSelect }: Props) {
  const regionName = (id: string) => world.regions.find((r) => r.id === id)?.name ?? id;
  const structures = world.structures.filter((s) => s.empire_id === empire.id);
  const armies = world.armies.filter((a) => a.empire_id === empire.id);
  return (
    <section className="card empire-card" style={{ borderTopColor: empire.color }}>
      <h3>
        <Swatch color={empire.color} /> {empire.name}
      </h3>
      <dl>
        <dt>Treasury</dt>
        <dd>{empire.treasury.toLocaleString()}</dd>
        <dt>Regions</dt>
        <dd>
          {empire.region_ids.map((id) => (
            <div key={id}>
              <EntityLink to={{ kind: 'region', id }} label={regionName(id)} onSelect={onSelect} />
            </div>
          ))}
        </dd>
        <dt>Fortresses</dt>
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
