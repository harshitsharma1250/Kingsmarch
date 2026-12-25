# API reference

All routes are under `/api`. Request and response bodies are JSON. Every successful mutating call returns the full new world as `world`. Errors return `{"error": "message"}`.

| Status | Meaning |
| --- | --- |
| 400 | Invalid input |
| 403 | The empire does not own the army, fortress or region |
| 404 | Unknown id or route |
| 409 | Conflicts with current state |

## `GET /api/world`

Returns the whole world: `map`, `tick`, `move_speed`, `regions`, `empires`, `structure_types`, `structures`, `armies`, `unit_types`, `formations`, `events` (newest first) and `decor`.

## `POST /api/structures`

```json
{ "empire_id": "valdoran", "type_id": "stone_castle", "x": 350, "y": 120, "name": "Optional name" }
```

Returns `201` with `structure` and `world`. Rejected when: the point is off the map (400), is in another empire's region (403), is within 40 units of another structure (409), or the treasury cannot pay the cost (400).

## `POST /api/armies`

```json
{
  "empire_id": "valdoran",
  "structure_id": "s1",
  "name": "Northern Host",
  "units": { "infantry": 100, "cavalry": 20, "ranged": 30 },
  "formation_id": "wedge"
}
```

Returns `201` with `army` and `world`. Counts must be whole numbers, 0 or more, with at least one unit in total. The total plus armies already stationed at the fortress must fit its capacity.

## `POST /api/armies/<id>/move`

```json
{ "empire_id": "valdoran", "region_id": "stonereach" }
```

Rejected when: the region is not connected to the army's current region (400), is owned by another empire (403), or the army is already marching (409).

## `POST /api/armies/<id>/disband`

```json
{ "empire_id": "valdoran" }
```

Removes an idle army. A marching army is rejected with 409.

## `POST /api/sim/tick`

```json
{ "steps": 1 }
```

Advances the simulation. `steps` is optional (default 1) and must be a whole number from 1 to 100.

## `POST /api/reset`

Restores the starting mock data and clears the event log.
