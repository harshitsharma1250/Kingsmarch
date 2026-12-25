import type { Region } from '../../types';
import { pts } from '../../utils/geometry';

interface Props {
  regions: Region[];
  colorOf: (empireId: string) => string;
  k: number;
  selectedId: string | null;
  /** While placing a structure, land not owned by this empire is dimmed. */
  placingFor: string | null;
}

/** Territory borders, placement dimming, the selection outline and region names. */
export default function RegionOverlay({ regions, colorOf, k, selectedId, placingFor }: Props) {
  return (
    <>
      {/* Borders are clipped to their own region, so both empires show on a shared edge. */}
      {regions.map((r) => (
        <polygon
          key={`border-${r.id}`}
          points={pts(r.polygon)}
          fill="none"
          stroke={colorOf(r.empire_id)}
          strokeWidth={10}
          clipPath={`url(#clip-${r.id})`}
          pointerEvents="none"
        />
      ))}

      {placingFor &&
        regions
          .filter((r) => r.empire_id !== placingFor)
          .map((r) => (
            <polygon key={`dim-${r.id}`} points={pts(r.polygon)} fill="#1c2420" fillOpacity={0.32} pointerEvents="none" />
          ))}

      {regions
        .filter((r) => r.id === selectedId)
        .map((r) => (
          <polygon
            key="selected"
            points={pts(r.polygon)}
            fill="none"
            stroke="#1f1f1a"
            strokeWidth={3 / k}
            strokeDasharray={`${8 / k} ${5 / k}`}
            clipPath={`url(#clip-${r.id})`}
            pointerEvents="none"
          />
        ))}

      <g pointerEvents="none" textAnchor="middle">
        {regions.map((r) => (
          <g key={`label-${r.id}`} transform={`translate(${r.label[0]} ${r.label[1]})`}>
            <text className="region-label">{r.name}</text>
            <text className="region-sub" y={20}>
              {r.terrain}
            </text>
          </g>
        ))}
      </g>
    </>
  );
}
