const ROWS = 7;
const GAP = 14;

/**
 * A printed halftone fade between two backgrounds: dots of the next colour start tiny
 * and swell until they merge into it. `to` is the colour being faded into.
 */
export default function DotEdge({ from, to }: { from: 'paper' | 'ink'; to: 'paper' | 'ink' }) {
  const colour = { paper: 'var(--paper)', ink: 'var(--dark-bg)' };
  const id = `dot-edge-${from}-${to}`;
  return (
    <div className="dot-edge" style={{ background: colour[from] }} aria-hidden="true">
      <svg width="100%" height={ROWS * GAP} style={{ display: 'block' }}>
        <defs>
          {Array.from({ length: ROWS }, (_, row) => {
            // never wider than its tile, or the pattern clips it and leaves slivers
            const r = 1 + (row / (ROWS - 1)) ** 1.2 * (GAP / 2 - 1);
            return (
              <pattern key={row} id={`${id}-${row}`} width={GAP} height={GAP} patternUnits="userSpaceOnUse" x={(row % 2) * (GAP / 2)}>
                <circle cx={GAP / 2} cy={GAP / 2} r={r} style={{ fill: colour[to] }} />
              </pattern>
            );
          })}
        </defs>
        {Array.from({ length: ROWS }, (_, row) => (
          <rect key={row} x="0" y={row * GAP} width="100%" height={GAP} fill={`url(#${id}-${row})`} />
        ))}
        {/* solid from the middle of the last row, so its dots melt into the next colour */}
        <rect x="0" y={ROWS * GAP - GAP / 2} width="100%" height={GAP / 2} style={{ fill: colour[to] }} />
      </svg>
    </div>
  );
}
