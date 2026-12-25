import type { Army, Selection, UnitCounts, World } from '../types';
import ArmyForm from './ArmyForm';

interface Props {
  world: World;
  empireId: string;
  selection: Selection | null;
  onSelect: (sel: Selection | null) => void;
  onEmpire: (id: string) => void;
  onCreateArmy: (structureId: string, name: string, units: UnitCounts, formationId: string) => Promise<boolean>;
  onMove: (armyId: string, regionId: string) => void;
}

function Swatch({ color }: { color: string }) {
  return <span className="swatch" style={{ background: color }} />;
}

export default function SidePanel({ world, empireId, selection, onSelect, onEmpire, onCreateArmy, onMove }: Props) {
  const empire = world.empires.find((e) => e.id === empireId)!;
  const empireById = (id: string) => world.empires.find((e) => e.id === id)!;
  const regionById = (id: string) => world.regions.find((r) => r.id === id)!;
  const typeById = (id: string) => world.structure_types.find((t) => t.id === id)!;
  const formationName = (id: string) => world.formations.find((f) => f.id === id)?.name ?? id;

  const ownedStructures = world.structures.filter((s) => s.empire_id === empire.id);
  const ownedArmies = world.armies.filter((a) => a.empire_id === empire.id);

  const link = (sel: Selection, label: string) => (
    <button className="link" onClick={() => onSelect(sel)}>
      {label}
    </button>
  );

  const unitRows = (units: UnitCounts) =>
    world.unit_types.map((u) => (
      <tr key={u.id}>
        <td>{u.name}</td>
        <td className="num">{units[u.id as keyof UnitCounts]}</td>
      </tr>
    ));

  function regionDetails(id: string) {
    const region = regionById(id);
    const owner = empireById(region.empire_id);
    const structures = world.structures.filter((s) => s.region_id === id);
    const armies = world.armies.filter((a) => a.region_id === id);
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
                {link({ kind: 'region', id: n }, regionById(n).name)}{' '}
                <span className="muted">({empireById(regionById(n).empire_id).name})</span>
              </div>
            ))}
          </dd>
          <dt>Structures</dt>
          <dd>
            {structures.length === 0 && <span className="muted">None</span>}
            {structures.map((s) => (
              <div key={s.id}>{link({ kind: 'structure', id: s.id }, s.name)}</div>
            ))}
          </dd>
          <dt>Armies</dt>
          <dd>
            {armies.length === 0 && <span className="muted">None</span>}
            {armies.map((a) => (
              <div key={a.id}>
                {link({ kind: 'army', id: a.id }, a.name)} <span className="muted">({a.total})</span>
              </div>
            ))}
          </dd>
        </dl>
      </section>
    );
  }

  function structureDetails(id: string) {
    const s = world.structures.find((x) => x.id === id);
    if (!s) return null;
    const type = typeById(s.type_id);
    const owner = empireById(s.empire_id);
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
            <dd>{link({ kind: 'region', id: s.region_id }, regionById(s.region_id).name)}</dd>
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
                  {link({ kind: 'army', id: a.id }, a.name)} <span className="muted">({a.total})</span>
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

  function armyDetails(a: Army) {
    const owner = empireById(a.empire_id);
    const region = regionById(a.region_id);
    const dest = a.destination_region_id ? regionById(a.destination_region_id) : null;
    const eta =
      a.destination && a.status === 'moving'
        ? Math.ceil(Math.hypot(a.destination[0] - a.x, a.destination[1] - a.y) / world.move_speed)
        : 0;
    const mine = a.empire_id === empire.id;
    return (
      <section className="card">
        <h3>{a.name}</h3>
        <dl>
          <dt>Owner</dt>
          <dd>
            <Swatch color={owner.color} /> {owner.name}
          </dd>
          <dt>Formation</dt>
          <dd>{formationName(a.formation_id)}</dd>
          <dt>Location</dt>
          <dd>
            {a.status === 'moving' ? `Leaving ${region.name}` : `In ${region.name}`}
            {a.structure_id && (
              <>
                {' '}
                at {link({ kind: 'structure', id: a.structure_id }, world.structures.find((s) => s.id === a.structure_id)?.name ?? '')}
              </>
            )}
          </dd>
        </dl>
        <table className="units">
          <tbody>
            {unitRows(a.units)}
            <tr className="total">
              <td>Total</td>
              <td className="num">{a.total}</td>
            </tr>
          </tbody>
        </table>

        {a.status === 'moving' && dest && (
          <div className="progress-block">
            <div className="progress-head">
              <span>Marching to {dest.name}</span>
              <span>{Math.round((a.progress ?? 0) * 100)}%</span>
            </div>
            <div className="progress">
              <div style={{ width: `${(a.progress ?? 0) * 100}%`, background: owner.color }} />
            </div>
            <p className="hint">Arrives in about {eta} tick{eta === 1 ? '' : 's'}.</p>
          </div>
        )}

        {a.status === 'idle' &&
          (mine ? (
            <div className="move-block">
              <h4>March to a connected region</h4>
              {region.neighbors.map((n) => {
                const target = regionById(n);
                const own = target.empire_id === empire.id;
                return (
                  <button
                    key={n}
                    className={own ? '' : 'blocked'}
                    onClick={() => onMove(a.id, n)}
                    title={own ? '' : 'Not your territory — the backend will refuse this order'}
                  >
                    {target.name}
                    {!own && <small> · foreign</small>}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="hint">Switch to {owner.name} to give orders.</p>
          ))}
      </section>
    );
  }

  let detail: React.ReactNode = <p className="hint">Click a region, fortress or army on the map to inspect it.</p>;
  if (selection?.kind === 'region') detail = regionDetails(selection.id);
  if (selection?.kind === 'structure') detail = structureDetails(selection.id);
  if (selection?.kind === 'army') {
    const army = world.armies.find((a) => a.id === selection.id);
    if (army) detail = armyDetails(army);
  }

  return (
    <aside className="side-panel">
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
              <div key={id}>{link({ kind: 'region', id }, regionById(id).name)}</div>
            ))}
          </dd>
          <dt>Fortresses</dt>
          <dd>
            {ownedStructures.length === 0 && <span className="muted">None</span>}
            {ownedStructures.map((s) => (
              <div key={s.id}>{link({ kind: 'structure', id: s.id }, s.name)}</div>
            ))}
          </dd>
          <dt>Armies</dt>
          <dd>
            {ownedArmies.length === 0 && <span className="muted">None</span>}
            {ownedArmies.map((a) => (
              <div key={a.id}>
                {link({ kind: 'army', id: a.id }, a.name)} <span className="muted">({a.total})</span>
              </div>
            ))}
          </dd>
        </dl>
      </section>
      {detail}
    </aside>
  );
}
