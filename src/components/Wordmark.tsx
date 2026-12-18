// "EYESIDE" drawn in 5x7 pixels as inline SVG: a display face with no font download.
const GLYPHS: Record<string, string[]> = {
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
};

const WORD = 'EYESIDE';
const WIDTH = WORD.length * 6 - 1;

const PATH = [...WORD]
  .flatMap((letter, i) =>
    GLYPHS[letter].flatMap((row, y) =>
      [...row].flatMap((cell, x) => (cell === '#' ? [`M${i * 6 + x} ${y}h1v1h-1z`] : [])),
    ),
  )
  .join('');

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${WIDTH + 0.6} 7.6`}
      role="img"
      aria-label="Eyeside"
      shapeRendering="crispEdges"
    >
      {/* Offset pink copy behind the ink, like a slightly misregistered print. */}
      <path d={PATH} transform="translate(0.6 0.6)" fill="var(--s-pink)" />
      <path d={PATH} fill="currentColor" />
    </svg>
  );
}
