// "EYESIDE" drawn as a 5x7 dot matrix in inline SVG: a display face with no font download.
const GLYPHS: Record<string, string[]> = {
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
};

const WORD = 'EYESIDE';
const WIDTH = WORD.length * 6 - 1;

const DOTS = [...WORD].flatMap((letter, i) =>
  GLYPHS[letter].flatMap((row, y) => [...row].flatMap((cell, x) => (cell === '#' ? [[i * 6 + x + 0.5, y + 0.5]] : []))),
);

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${WIDTH} 7`} role="img" aria-label="Eyeside">
      {DOTS.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={0.44} fill="currentColor" />
      ))}
    </svg>
  );
}
