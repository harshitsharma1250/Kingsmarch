import { useEffect, useState } from 'react';
import * as api from './api';
import MapView from './components/map/MapView';
import SidePanel from './components/panel/SidePanel';
import PlacementBanner from './components/PlacementBanner';
import Toast from './components/Toast';
import Toolbar from './components/Toolbar';
import { useNotice } from './hooks/useNotice';
import { useSimulation } from './hooks/useSimulation';
import type { Selection, UnitCounts, World } from './types';

export default function App() {
  const [world, setWorld] = useState<World | null>(null);
  const [empireId, setEmpireId] = useState('');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [placingId, setPlacingId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { notice, ok, fail, clear } = useNotice();

  useEffect(() => {
    api
      .getWorld()
      .then((w) => {
        setWorld(w);
        setEmpireId(w.empires[0].id);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, []);

  useSimulation(running, speed, setWorld, (e) => {
    setRunning(false);
    fail(e);
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlacingId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /** Run an API call; on success store the returned world, on failure show the error. */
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
      ok(`${res.structure.name} built.`);
    }
  };

  const handleCreateArmy = async (structureId: string, name: string, units: UnitCounts, formationId: string) => {
    const res = await run(() =>
      api.createArmy({ empire_id: empireId, structure_id: structureId, name, units, formation_id: formationId }),
    );
    if (res) {
      setSelection({ kind: 'army', id: res.army.id });
      ok(`${res.army.name} raised.`);
    }
    return res !== null;
  };

  const handleMove = async (armyId: string, regionId: string) => {
    const res = await run(() => api.moveArmy(armyId, empireId, regionId));
    if (res) ok(`${res.army.name} is on the march.`);
  };

  const handleDisband = async (armyId: string) => {
    if (!window.confirm('Disband this army? Its soldiers are lost.')) return;
    const res = await run(() => api.disbandArmy(armyId, empireId));
    if (res) {
      setSelection(null);
      ok(`${res.army.name} disbanded.`);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset the world to its starting mock data?')) return;
    setRunning(false);
    const res = await run(() => api.resetWorld());
    if (res) {
      setSelection(null);
      setPlacingId(null);
      ok('World reset.');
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
          {placing && <PlacementBanner type={placing} empire={empire} onCancel={() => setPlacingId(null)} />}
          {notice && <Toast notice={notice} onDismiss={clear} />}
        </div>
        <SidePanel
          world={world}
          empireId={empireId}
          selection={selection}
          onSelect={setSelection}
          onEmpire={changeEmpire}
          onCreateArmy={handleCreateArmy}
          onMove={handleMove}
          onDisband={handleDisband}
        />
      </div>
    </div>
  );
}
