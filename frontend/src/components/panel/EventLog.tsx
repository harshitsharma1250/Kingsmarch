import type { GameEvent } from '../../types';

/** Most recent events first, each tagged with the tick it happened on. */
export default function EventLog({ events }: { events: GameEvent[] }) {
  return (
    <section className="card">
      <h3>Recent events</h3>
      {events.length === 0 ? (
        <p className="hint">Nothing has happened yet.</p>
      ) : (
        <ul className="event-log">
          {events.map((e, i) => (
            <li key={`${e.tick}-${i}`}>
              <span className="muted">t{e.tick}</span> {e.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
