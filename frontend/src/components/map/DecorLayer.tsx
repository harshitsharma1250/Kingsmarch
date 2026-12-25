import type { Decor } from '../../types';
import { smoothPath } from '../../utils/geometry';

/** Rivers, mountain peaks and trees. Purely visual, never clickable. */
export default function DecorLayer({ decor }: { decor: Decor }) {
  return (
    <>
      <g pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {decor.rivers.map((r) => (
          <g key={r.id}>
            <path d={smoothPath(r.points)} stroke="#6f9fba" strokeWidth={11} />
            <path d={smoothPath(r.points)} stroke="#a2cadc" strokeWidth={5} />
          </g>
        ))}
      </g>
      <g pointerEvents="none">
        {decor.glyphs.map((g, i) =>
          g.kind === 'peak' ? (
            <g key={i} transform={`translate(${g.x} ${g.y}) scale(${g.s})`}>
              <path d="M-11 7 L0 -12 L11 7 Z" fill="#8d8473" />
              <path d="M0 -12 L11 7 L3 7 Z" fill="#756d5f" />
              <path d="M-3.5 -5 L0 -12 L3.5 -5 L1 -6.5 L-1 -4.5 Z" fill="#f3f0e9" />
            </g>
          ) : (
            <g key={i} transform={`translate(${g.x} ${g.y}) scale(${g.s})`}>
              <rect x={-1.2} y={1} width={2.4} height={5} fill="#5b4632" />
              <circle cy={-3} r={7} fill="#4c7a43" />
              <circle cx={-2} cy={-5} r={3} fill="#5f8f55" />
            </g>
          ),
        )}
      </g>
    </>
  );
}
