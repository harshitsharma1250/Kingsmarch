import type { Army } from '../../types';

interface Props {
  armies: Army[];
  colorOf: (empireId: string) => string;
  k: number;
}

/** A dashed line from each marching army to its destination. */
export default function MovementPaths({ armies, colorOf, k }: Props) {
  return (
    <>
      {armies
        .filter((a) => a.status === 'moving' && a.destination)
        .map((a) => (
          <g key={a.id} pointerEvents="none">
            <line
              x1={a.x}
              y1={a.y}
              x2={a.destination![0]}
              y2={a.destination![1]}
              stroke={colorOf(a.empire_id)}
              strokeWidth={2.5 / k}
              strokeDasharray={`${7 / k} ${5 / k}`}
            />
            <circle cx={a.destination![0]} cy={a.destination![1]} r={7 / k} fill="none" stroke={colorOf(a.empire_id)} strokeWidth={2.5 / k} />
          </g>
        ))}
    </>
  );
}
