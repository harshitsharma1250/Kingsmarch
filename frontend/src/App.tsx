import { useCallback, useEffect, useState } from 'react';
import * as api from './api';
import MapView from './components/MapView';
import SidePanel from './components/SidePanel';
import Toolbar from './components/Toolbar';
import type { Selection, UnitCounts, World } from './types';

interface Notice {
  kind: 'error' | 'ok';
  text: string;
}

export default function App() {
  const [world, setWorld] = useState<World | null>(null);
  const [empireId, setEmpireId] = useState('');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [placingId, setPlacingId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fail = useCallback((e: unknown) => setNotice({ kind: 'error', text: (e as Error).message }), []);

  useEffect(() => {
    api
      .getWorld()
      .then((w) => {
        setWorld(w);
        setEmpireId(w.empires[0].id);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, []);

  // Simulation clock. The frontend only asks the backend to advance; all state changes happen there.
  useEffect(() => {
    if (!running) return;
    let stopped = false;
    let timer = 0;
    const loop = async () => {
      try {
        const res = await api.tick(1);
        setWorld(res.world);
      } catch (e) {
        stopped = true;
        setRunning(false);
        fail(e);
        return;
      }
      if (!stopped) timer = window.setTimeout(loop, 1000 / speed);
    };
    timer = window.setTimeout(loop, 1000 / speed);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [running, speed, fail]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlacingId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function run<T extends { world: World }>(action: () => Promise<T>): Promise<T | null> {
    try {
      const res = await action();
      setWorld(res.world);
      return res;
    } catch (e) {
      fail(e);
      return null;
    }
  }

  if (loadError) return <div className="boot">{loadError}</div>;
  if (!world) return <div className="boot">Loading Kingsmarch…</div>;

  const placing = world.structure_types.find((t) => t.id === placingId) ?? null;
  const empire = world.empires.find((e) => e.id === empireId)!;

  const handlePlace = async (x: number, y: number) => {
    if (!placing) return;
    const res = await run(() => api.placeStructure({ empire_id: empireId, type_id: placing.id, x, y }));
    if (res) {
      setSelection({ kind: 'structure', id: res.structure.id });
      setPlacingId(null);
      setNotice({ kind: 'ok', text: `${res.structure.name} built.` });
    }
  };

  const handleCreateArmy = async (structureId: string, name: string, units: UnitCounts, formationId: string) => {
    const res = await run(() =>
      api.createArmy({ empire_id: empireId, structure_id: structureId, name, units, formation_id: formationId }),
    );
    if (res) {
      setSelection({ kind: 'army', id: res.army.id });
      setNotice({ kind: 'ok', text: `${res.army.name} raised.` });
    }
    return res !== null;
  };

  const handleMove = async (armyId: string, regionId: string) => {
    const res = await run(() => api.moveArmy(armyId, empireId, regionId));
    if (res) setNotice({ kind: 'ok', text: `${res.army.name} is on the march.` });
  };

  const handleReset = async () => {
    if (!window.confirm('Reset the world to its starting mock data?')) return;
    setRunning(false);
    const res = await run(() => api.resetWorld());
    if (res) {
      setSelection(null);
      setPlacingId(null);
      setNotice({ kind: 'ok', text: 'World reset.' });
    }
  };

  const changeEmpire = (id: string) => {
    setEmpireId(id);
    setPlacingId(null);
  };

  return (
    <div className="app">
      <Toolbar
        world={world}
        empireId={empireId}
        onEmpire={changeEmpire}
        placingId={placingId}
        onPlacing={setPlacingId}
        running={running}
        onToggleRun={() => setRunning((r) => !r)}
        speed={speed}
        onSpeed={setSpeed}
        onReset={handleReset}
      />
      <div className="main">
        <div className="map-area">
          <MapView
            world={world}
            selection={selection}
            empireId={empireId}
            placing={placing}
            onSelect={setSelection}
            onPlace={handlePlace}
          />
          {placing && (
            <div className="banner">
              Placing <strong>{placing.name}</strong> ({placing.cost}) — click inside {empire.name} territory.
              <button onClick={() => setPlacingId(null)}>Cancel (Esc)</button>
            </div>
          )}
          {notice && (
            <div className={`toast ${notice.kind}`} onClick={() => setNotice(null)} role="status">
              {notice.text}
            </div>
          )}
        </div>
        <SidePanel
          world={world}
          empireId={empireId}
          selection={selection}
          onSelect={setSelection}
          onEmpire={changeEmpire}
          onCreateArmy={handleCreateArmy}
          onMove={handleMove}
        />
      </div>
    </div>
  );
}
