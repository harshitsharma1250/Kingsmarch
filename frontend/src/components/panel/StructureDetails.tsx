import type { Empire, Selection, Structure, UnitCounts, World } from '../../types';
import ArmyForm from './ArmyForm';
import EntityLink from './EntityLink';
import Swatch from './Swatch';

interface Props {
  world: World;
  structure: Structure;
  empire: Empire;
  onSelect: (sel: Selection) => void;
  onCreateArmy: (structureId: string, name: string, units: UnitCounts, formationId: string) => Promise<boolean>;
}

export default function StructureDetails({ world, structure: s, empire, onSelect, onCreateArmy }: Props) {
  const type = world.structure_types.find((t) => t.id === s.type_id)!;
  const owner = world.empires.find((e) => e.id === s.empire_id)!;
  const region = world.regions.find((r) => r.id === s.region_id)!;
  const stationed = world.armies.filter((a) => a.structure_id === s.id);
  const garrisoned = stationed.reduce((sum, a) => sum + a.total, 0);
  return (
    <>
      <section className="card">
        <h3>{s.name}</h3>
        <dl>
          <dt>Type</dt>
          <dd>{type.name}</dd>
          <dt>Owner</dt>
          <dd>
            <Swatch color={owner.color} /> {owner.name}
          </dd>
          <dt>Region</dt>
          <dd>
            <EntityLink to={{ kind: 'region', id: region.id }} label={region.name} onSelect={onSelect} />
          </dd>
          <dt>Durability</dt>
          <dd>
            {s.durability} / {type.durability}
          </dd>
          <dt>Capacity</dt>
          <dd>
            {garrisoned} / {type.capacity} garrisoned
          </dd>
          <dt>Armies</dt>
          <dd>
            {stationed.length === 0 && <span className="muted">None stationed</span>}
            {stationed.map((a) => (
              <div key={a.id}>
                <EntityLink to={{ kind: 'army', id: a.id }} label={a.name} onSelect={onSelect} />{' '}
                <span className="muted">({a.total})</span>
              </div>
            ))}
          </dd>
        </dl>
      </section>
      {s.empire_id === empire.id ? (
        <ArmyForm
          key={s.id}
          world={world}
          structure={s}
          type={type}
          onCreate={(name, units, formation) => onCreateArmy(s.id, name, units, formation)}
        />
      ) : (
        <p className="hint">Switch to {owner.name} to raise armies here.</p>
      )}
    </>
  );
}
