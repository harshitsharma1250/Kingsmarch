# Kingsmarch

An early prototype of an empire strategy simulation. Two fictional empires share a small four-region world. You can inspect the map, build fortresses, raise armies and march them between connected regions of your own empire.

This is the first slice of a larger planned project. See [Known limitations](#known-limitations).

## Requirements

- Python 3.9 or newer
- Node.js 18 or newer

Everything runs locally. No external services, Docker or GPU.

## Setup and run

Use two terminals, starting from the repository root.

**Backend** (http://127.0.0.1:5000)

```bash
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate      macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

**Frontend** (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The dev server proxies `/api` to the backend.

After the one-time installs above, `scripts/dev.sh` (macOS/Linux/Git Bash) or `scripts/dev.ps1` (Windows PowerShell) starts both servers together.

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest
```

The tests cover structure placement, army creation, movement orders, disbanding, the event log, the simulation tick, the geometry helpers and the integrity of the mock data. They include rejected invalid requests.

To type-check and build the frontend: `cd frontend && npm run build`.

## What is implemented

- **World map**: four regions (plains, mountains, forest, river) drawn as SVG, with a legend. Drag to pan, scroll or use the buttons to zoom, click to select. Borders are drawn in each empire's colour.
- **Empires**: two fictional empires, each controlling two regions. The toolbar selector chooses which empire you act as; the side panel shows its treasury, regions, fortresses and armies.
- **Structures**: three preset types (Palisade Fort, Stone Castle, Grand Fortress) with capacity, durability and a one-off build cost taken from the treasury. Pick a type in the toolbar, then click inside your own territory. Click a structure to inspect it.
- **Armies**: raise a named army at one of your fortresses with infantry, cavalry and ranged counts and a preset formation. Armies appear as one marker showing the total unit count. An idle army can be disbanded.
- **Movement**: send an army to a connected region of your own empire. It travels in a straight line at a fixed speed per tick, and the side panel shows progress.
- **Simulation**: Play, Pause and 1×/2×/4× speed. The frontend only asks the backend to advance one tick at a time; movement is computed entirely by the backend and is deterministic.
- **Event log**: the side panel lists recent events (buildings, armies raised, marches, arrivals, disbandments) with the tick they happened on.
- **Validation (backend)**: ownership, placement location and spacing, treasury, unit counts, garrison capacity, formation, and movement connectivity and ownership. Rejections are shown as messages on the map. The foreign-region buttons in the army panel are deliberately clickable so a rejected order can be seen.
- **Reset**: the Reset button restores the starting mock data.

More detail: [architecture](docs/ARCHITECTURE.md) and [API reference](docs/API.md).

## Known limitations

- **No database and no persistence.** State is held in memory and the mock data is reloaded whenever the backend restarts.
- No combat, diplomacy, taxation, economy, territorial conquest or autonomous empires.
- Armies move in a straight line between region anchor points. There is no pathfinding, and they cannot be ordered back into a fortress.
- Structures cannot be damaged, repaired or demolished.
- The empire selector lets you act as either empire. There are no accounts.
- The world is a fixed hand-written map. There is no terrain generation.
- The UI has not been tested on touch devices or small screens.
