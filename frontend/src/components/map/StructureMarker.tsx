import type { Structure } from '../../types';
import StructureIcon from './StructureIcon';

interface Props {
  structure: Structure;
  color: string;
  k: number;
  selected: boolean;
}

/** A structure drawn at constant on-screen size, whatever the zoom. */
export default function StructureMarker({ structure: s, color, k, selected }: Props) {
  return (
    <g transform={`translate(${s.x} ${s.y}) scale(${1 / k})`} data-kind="structure" data-id={s.id} className="marker">
      {selected && <circle r={28} fill="#fff" fillOpacity={0.35} stroke="#1f1f1a" strokeWidth={2} strokeDasharray="5 3" />}
      <StructureIcon typeId={s.type_id} color={color} />
      <text className="marker-label" y={s.type_id === 'grand_fortress' ? 30 : 25}>
        {s.name}
      </text>
    </g>
  );
}
