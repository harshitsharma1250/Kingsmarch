/** Fortress glyph. Size and shape depend on the structure type. */
export default function StructureIcon({ typeId, color }: { typeId: string; color: string }) {
  const w = typeId === 'grand_fortress' ? 17 : typeId === 'stone_castle' ? 13 : 10;
  const h = w * 1.1;
  const wall = '#7a7066';
  return (
    <g stroke={color} strokeWidth={2.5} strokeLinejoin="round">
      {typeId === 'palisade_fort' ? (
        <>
          <rect x={-w} y={-h / 2} width={2 * w} height={h} fill={wall} />
          {[-w * 0.6, 0, w * 0.6].map((x) => (
            <path key={x} d={`M${x - 3} ${-h / 2} L${x} ${-h / 2 - 6} L${x + 3} ${-h / 2} Z`} fill={wall} />
          ))}
        </>
      ) : (
        <>
          {typeId === 'grand_fortress' && (
            <>
              <rect x={-w - 3} y={-h / 2 - 8} width={7} height={h + 8} fill={wall} />
              <rect x={w - 4} y={-h / 2 - 8} width={7} height={h + 8} fill={wall} />
            </>
          )}
          <rect x={-w} y={-h / 2} width={2 * w} height={h} fill={wall} />
          {[-w, -w * 0.25, w * 0.5].map((x) => (
            <rect key={x} x={x} y={-h / 2 - 5} width={w * 0.5} height={5} fill={wall} />
          ))}
        </>
      )}
      <rect x={-3} y={h / 2 - 7} width={6} height={7} fill="#2d2924" stroke="none" />
    </g>
  );
}
