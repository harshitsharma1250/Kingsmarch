import type { Army, Empire, Selection, World } from '../../types';
import EntityLink from './EntityLink';
import Swatch from './Swatch';

interface Props {
  world: World;
  army: Army;
  /** The empire currently acting. */
  empire: Empire;
  onSelect: (sel: Selection) => void;
  onMove: (armyId: string, regionId: string) => void;
  onDisband: (armyId: string) => void;
}

export default function ArmyDetails({ world, army: a, empire, onSelect, onMove, onDisband }: Props) {
  const owner = world.empires.find((e) => e.id === a.empire_id)!;
  const regionById = (id: string) => world.regions.find((r) => r.id === id)!;
  const region = regionById(a.region_id);
  const dest = a.destination_region_id ? regionById(a.destination_region_id) : null;
  const home = a.structure_id ? world.structures.find((s) => s.id === a.structure_id) : undefined;
  const formation = world.formations.find((f) => f.id === a.formation_id)?.name ?? a.formation_id;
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
        <dd>{formation}</dd>
        <dt>Location</dt>
        <dd>
          {a.status === 'moving' ? `Leaving ${region.name}` : `In ${region.name}`}
          {home && (
            <>
              {' '}
              at <EntityLink to={{ kind: 'structure', id: home.id }} label={home.name} onSelect={onSelect} />
            </>
          )}
        </dd>
      </dl>
      <table className="units">
        <tbody>
          {world.unit_types.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td className="num">{a.units[u.id as keyof Army['units']]}</td>
            </tr>
          ))}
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
          <p className="hint">
            Arrives in about {eta} tick{eta === 1 ? '' : 's'}.
          </p>
        </div>
      )}

      {a.status === 'idle' &&
        (mine ? (
          <>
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
            <button className="danger" onClick={() => onDisband(a.id)}>
              Disband army
            </button>
          </>
        ) : (
          <p className="hint">Switch to {owner.name} to give orders.</p>
        ))}
    </section>
  );
}
