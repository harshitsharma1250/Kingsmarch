import type { Empire, StructureType } from '../types';

interface Props {
  type: StructureType;
  empire: Empire;
  onCancel: () => void;
}

export default function PlacementBanner({ type, empire, onCancel }: Props) {
  return (
    <div className="banner">
      Placing <strong>{type.name}</strong> ({type.cost}) — click inside {empire.name} territory.
      <button onClick={onCancel}>Cancel (Esc)</button>
    </div>
  );
}
