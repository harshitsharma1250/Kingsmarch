import { useState } from 'react';
import type { Structure, StructureType, UnitCounts, World } from '../types';

interface Props {
  world: World;
  structure: Structure;
  type: StructureType;
  onCreate: (name: string, units: UnitCounts, formationId: string) => Promise<boolean>;
}

const toCount = (v: string) => (v.trim() === '' ? 0 : Number(v));

export default function ArmyForm({ world, structure, type, onCreate }: Props) {
  const [name, setName] = useState('');
  const [counts, setCounts] = useState({ infantry: '50', cavalry: '0', ranged: '0' });
  const [formation, setFormation] = useState(world.formations[0].id);

  const garrisoned = world.armies
    .filter((a) => a.structure_id === structure.id)
    .reduce((sum, a) => sum + a.total, 0);
  const requested = toCount(counts.infantry) + toCount(counts.cavalry) + toCount(counts.ranged);
  const free = type.capacity - garrisoned;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreate(
      name,
      {
        infantry: toCount(counts.infantry),
        cavalry: toCount(counts.cavalry),
        ranged: toCount(counts.ranged),
      },
      formation,
    );
    if (ok) setName('');
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>Raise an army</h3>
      <label>
        Name
        <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="e.g. Northern Host" />
      </label>
      <div className="unit-grid">
        {world.unit_types.map((u) => (
          <label key={u.id} title={u.description}>
            {u.name}
            <input
              type="number"
              step={1}
              value={counts[u.id as keyof typeof counts]}
              onChange={(e) => setCounts({ ...counts, [u.id]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <label>
        Formation
        <select value={formation} onChange={(e) => setFormation(e.target.value)}>
          {world.formations.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} — {f.description}
            </option>
          ))}
        </select>
      </label>
      <p className={`hint ${requested > free ? 'warn' : ''}`}>
        Total {requested} · room for {free} of {type.capacity}
      </p>
      <button className="primary" type="submit">
        Create army
      </button>
    </form>
  );
}
