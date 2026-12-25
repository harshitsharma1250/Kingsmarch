import type { Army } from '../../types';

interface Props {
  army: Army;
  color: string;
  k: number;
  selected: boolean;
  /** Screen-pixel offset from the army's map position, used to stack armies. */
  dx: number;
  dy: number;
}

/** One pill per army, showing its total unit count. Drawn dashed while marching. */
export default function ArmyMarker({ army, color, k, selected, dx, dy }: Props) {
  return (
    <g
      transform={`translate(${army.x} ${army.y}) scale(${1 / k}) translate(${dx} ${dy})`}
      data-kind="army"
      data-id={army.id}
      className="marker"
    >
      <rect
        x={-20}
        y={-10}
        width={40}
        height={20}
        rx={10}
        fill={color}
        stroke={selected ? '#ffd84d' : '#fff'}
        strokeWidth={selected ? 3.5 : 2}
        strokeDasharray={army.status === 'moving' ? '4 2' : undefined}
      />
      <text className="army-count" y={4.5}>
        {army.total}
      </text>
      {selected && (
        <text className="marker-label" y={26}>
          {army.name}
        </text>
      )}
    </g>
  );
}
