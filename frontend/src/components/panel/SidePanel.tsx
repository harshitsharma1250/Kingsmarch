import type { Selection, UnitCounts, World } from '../../types';
import ArmyDetails from './ArmyDetails';
import EmpireCard from './EmpireCard';
import EventLog from './EventLog';
import RegionDetails from './RegionDetails';
import StructureDetails from './StructureDetails';

interface Props {
  world: World;
  empireId: string;
  selection: Selection | null;
  onSelect: (sel: Selection | null) => void;
  onEmpire: (id: string) => void;
  onCreateArmy: (structureId: string, name: string, units: UnitCounts, formationId: string) => Promise<boolean>;
  onMove: (armyId: string, regionId: string) => void;
  onDisband: (armyId: string) => void;
}

export default function SidePanel(p: Props) {
  const { world, selection } = p;
  const empire = world.empires.find((e) => e.id === p.empireId)!;

  let detail: React.ReactNode = <p className="hint">Click a region, fortress or army on the map to inspect it.</p>;
  if (selection?.kind === 'region') {
    const region = world.regions.find((r) => r.id === selection.id);
    if (region) detail = <RegionDetails world={world} region={region} empire={empire} onSelect={p.onSelect} onEmpire={p.onEmpire} />;
  } else if (selection?.kind === 'structure') {
    const structure = world.structures.find((s) => s.id === selection.id);
    if (structure)
      detail = (
        <StructureDetails world={world} structure={structure} empire={empire} onSelect={p.onSelect} onCreateArmy={p.onCreateArmy} />
      );
  } else if (selection?.kind === 'army') {
    const army = world.armies.find((a) => a.id === selection.id);
    if (army)
      detail = (
        <ArmyDetails world={world} army={army} empire={empire} onSelect={p.onSelect} onMove={p.onMove} onDisband={p.onDisband} />
      );
  }

  return (
    <aside className="side-panel">
      <EmpireCard world={world} empire={empire} onSelect={p.onSelect} />
      {detail}
      <EventLog events={world.events} />
    </aside>
  );
}
