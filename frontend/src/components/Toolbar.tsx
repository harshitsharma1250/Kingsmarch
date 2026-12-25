import { SPEEDS } from '../constants';
import type { World } from '../types';

interface Props {
  world: World;
  empireId: string;
  onEmpire: (id: string) => void;
  placingId: string | null;
  onPlacing: (id: string | null) => void;
  running: boolean;
  onToggleRun: () => void;
  speed: number;
  onSpeed: (s: number) => void;
  onReset: () => void;
}


export default function Toolbar(p: Props) {
  const empire = p.world.empires.find((e) => e.id === p.empireId);
  return (
    <header className="toolbar">
      <span className="brand">Kingsmarch</span>

      <div className="tb-group">
        <span className="swatch" style={{ background: empire?.color }} />
        <select value={p.empireId} onChange={(e) => p.onEmpire(e.target.value)} aria-label="Empire">
          {p.world.empires.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <span className="treasury" title="Treasury">
          ⛁ {empire?.treasury.toLocaleString()}
        </span>
      </div>

      <div className="tb-group">
        <span className="tb-label">Build</span>
        {p.world.structure_types.map((t) => (
          <button
            key={t.id}
            className={p.placingId === t.id ? 'active' : ''}
            onClick={() => p.onPlacing(p.placingId === t.id ? null : t.id)}
            title={`${t.description} Capacity ${t.capacity}, durability ${t.durability}.`}
          >
            {t.name} <small>{t.cost}</small>
          </button>
        ))}
      </div>

      <div className="spacer" />

      <div className="tb-group">
        <button className={`primary ${p.running ? 'active' : ''}`} onClick={p.onToggleRun}>
          {p.running ? '❚❚ Pause' : '▶ Play'}
        </button>
        {SPEEDS.map((s) => (
          <button key={s} className={p.speed === s ? 'active' : ''} onClick={() => p.onSpeed(s)}>
            {s}×
          </button>
        ))}
        <span className="tick">Tick {p.world.tick}</span>
      </div>

      <button onClick={p.onReset} title="Restore the mock seed data">
        Reset
      </button>
    </header>
  );
}
