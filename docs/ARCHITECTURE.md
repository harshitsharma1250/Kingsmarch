# Architecture

## Layers

```
frontend (React + TypeScript)  ──HTTP /api──▶  api  ──▶  services  ──▶  store
                                                            │
                                                            └──▶ data (static mock data)
```

| Layer | Location | Responsibility |
| --- | --- | --- |
| API | `backend/kingsmarch/api/` | Parse the request, call one service, return JSON. No game rules. |
| Services | `backend/kingsmarch/services/` | Validation, actions, the simulation tick, the event log and the world snapshot. |
| Store | `backend/kingsmarch/store.py` | In-memory state. The only module that would change when a database is added. |
| Data | `backend/kingsmarch/data/` | Static mock data: map geometry, catalogs and the starting state. |

Services raise `ServiceError(message, status)`. The app turns it into `{"error": message}` with that status. Status codes: 400 invalid input, 403 not your territory or army, 404 unknown id, 409 conflict with current state.

## Simulation

The simulation advances only when the client calls `POST /api/sim/tick`. A tick moves every marching army a fixed number of map pixels towards its destination, in army-id order. There is no wall-clock time and no randomness, so the same actions and ticks always give the same state. Play and Pause exist only in the browser: it decides when to ask for the next tick.

## Map

The world is 1000 × 700 units. Four regions form a 2×2 grid with shared jagged borders. A point belongs to a region by a point-in-polygon test, which is how structure placement is validated. Rivers, mountain peaks and trees are decoration only; peak and tree positions use a fixed random seed so they never change.

## Frontend

- `App.tsx` holds app state and wires user actions to the API client in `api.ts`. Every mutating response carries the full new world snapshot.
- `hooks/` holds the reusable behaviour: `useViewport` (pan, zoom, click versus drag), `useSimulation` (the tick timer) and `useNotice` (self-dismissing messages).
- `components/map/` draws the SVG in layers: terrain, decoration, borders and labels, movement lines, structures, armies. Markers are drawn at a constant on-screen size.
- `components/panel/` holds the side panel: one component per kind of selection, plus the empire card and the event log.

## Adding persistence later

Replace `store.py` with a database-backed implementation of the same attributes (`empires`, `structures`, `armies`, `events`, `tick`, id counters) and keep the services unchanged, or move the reads and writes into small repository functions. The tests build their own `Store`, so they can be pointed at a temporary database.
