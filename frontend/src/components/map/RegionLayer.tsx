import { TERRAIN_FILL } from '../../constants';
import type { Region } from '../../types';
import { pts } from '../../utils/geometry';

interface Props {
  regions: Region[];
  colorOf: (empireId: string) => string;
}

/** Terrain fill plus a faint tint of the owning empire's colour. Regions are the click targets. */
export default function RegionLayer({ regions, colorOf }: Props) {
  return (
    <>
      {regions.map((r) => (
        <polygon key={r.id} points={pts(r.polygon)} fill={TERRAIN_FILL[r.terrain]} data-kind="region" data-id={r.id} />
      ))}
      {regions.map((r) => (
        <polygon key={`tint-${r.id}`} points={pts(r.polygon)} fill={colorOf(r.empire_id)} fillOpacity={0.14} pointerEvents="none" />
      ))}
    </>
  );
}
