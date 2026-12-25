// Sikku kolam generator. A grid of pulli (dots) with one strand looping round them.
// The strand moves diagonally between the midpoints of the cell sides. Where two cells meet it
// either crosses or is turned back; on the outer edge it always turns. The seed picks the turns,
// so the same slug always gives the same drawing.

export type Rng = () => number;

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

export function rng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface KolamOptions {
  cols: number;
  rows: number;
  /** Which cells hold a pulli. Default: all of them. */
  has?: (c: number, r: number) => boolean;
  seed: string;
  /** Cell size in SVG units. */
  cell?: number;
  cellY?: number;
  /** Mirror the drawing left to right ('x') or in both directions ('xy'). */
  symmetry?: 'none' | 'x' | 'xy';
  /** 0 to 1. Higher turns the strand back more often, which makes rounder, looser loops. */
  turn?: number;
}

export interface Kolam {
  width: number;
  height: number;
  dots: [number, number][];
  /** One closed path: the whole drawing is a single line. */
  d: string;
}

type Turn = 'H' | 'V' | null; // null: the strands cross
interface Step { x: number; y: number; dx: number; dy: number; nx: number; ny: number }

export function kolam(o: KolamOptions): Kolam {
  const { cols, rows, seed, cell = 40, cellY = cell, symmetry = 'xy', turn = 0.3 } = o;
  const has = (c: number, r: number) =>
    c >= 0 && r >= 0 && c < cols && r < rows && (o.has ? o.has(c, r) : true);
  const key = (x: number, y: number) => y * (2 * cols + 1) + x;

  // Side midpoints. Horizontal sides sit at (odd, even), vertical sides at (even, odd).
  const inner: [number, number, 'H' | 'V'][] = [];
  const edge = new Map<number, Turn>();
  for (let y = 0; y <= 2 * rows; y++) {
    for (let x = 0; x <= 2 * cols; x++) {
      if ((x + y) % 2 === 0) continue;
      const side = y % 2 === 0 ? 'H' : 'V';
      const a = side === 'H' ? has((x - 1) / 2, y / 2 - 1) : has(x / 2 - 1, (y - 1) / 2);
      const b = side === 'H' ? has((x - 1) / 2, y / 2) : has(x / 2, (y - 1) / 2);
      if (a && b) inner.push([x, y, side]);
      else if (a || b) edge.set(key(x, y), side);
    }
  }

  const W = 2 * cols, H = 2 * rows;
  const twins = (x: number, y: number): [number, number][] =>
    symmetry === 'none' ? [[x, y]]
      : symmetry === 'x' ? [[x, y], [W - x, y]]
        : [[x, y], [W - x, y], [x, H - y], [W - x, H - y]];

  function pick(random: Rng) {
    const turns = new Map(edge);
    for (const [x, y, side] of inner) {
      if (turns.has(key(x, y))) continue;
      const value: Turn = random() < turn ? side : null;
      for (const [tx, ty] of twins(x, y)) turns.set(key(tx, ty), value);
    }
    return turns;
  }

  const start = (() => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (has(c, r)) return [2 * c + 1, 2 * r] as const;
    throw new Error('kolam needs at least one pulli');
  })();
  const total = 2 * inner.length + edge.size;

  function trace(turns: Map<number, Turn>, x0: number, y0: number, dx0: number, dy0: number): Step[] {
    const steps: Step[] = [];
    let x = x0, y = y0, dx = dx0, dy = dy0;
    do {
      const t = turns.get(key(x, y));
      const nx = t === 'V' ? -dx : dx;
      const ny = t === 'H' ? -dy : dy;
      steps.push({ x, y, dx, dy, nx, ny });
      dx = nx; dy = ny; x += dx; y += dy;
      if (steps.length > total + 4) throw new Error('kolam strand did not close');
    } while (!(x === x0 && y === y0 && dx === dx0 && dy === dy0));
    return steps;
  }

  // Look for a symmetric drawing that closes as one line. If none turns up, join the loops that remain.
  let turns = new Map<number, Turn>();
  let strand: Step[] = [];
  for (let n = 0; n < 1500; n++) {
    const t = pick(rng(hash(seed) + n * 7919));
    const s = trace(t, start[0], start[1], 1, -1);
    if (s.length > strand.length) { strand = s; turns = t; }
    if (s.length === total) break;
  }
  while (strand.length < total) {
    const seen = new Map<number, number>();
    for (const s of strand) seen.set(key(s.x, s.y), (seen.get(key(s.x, s.y)) ?? 0) + 1);
    const join = inner.find(([x, y]) => seen.get(key(x, y)) === 1);
    if (!join) break;
    const [x, y, side] = join;
    turns.set(key(x, y), turns.get(key(x, y)) ? null : side);
    strand = trace(turns, start[0], start[1], 1, -1);
  }

  // Smooth the corners: tangents are diagonal at a crossing and run along the side at a turn.
  const sx = cell / 2, sy = cellY / 2, k = 0.56;
  const f = (n: number) => +n.toFixed(1);
  let d = `M${f(strand[0].x * sx)} ${f(strand[0].y * sy)}`;
  strand.forEach((a, i) => {
    const b = strand[(i + 1) % strand.length];
    const ta = [a.dx + a.nx, a.dy + a.ny].map((v) => Math.sign(v));
    const tb = [b.dx + b.nx, b.dy + b.ny].map((v) => Math.sign(v));
    const na = Math.hypot(ta[0], ta[1]) || 1, nb = Math.hypot(tb[0], tb[1]) || 1;
    d += `C${f((a.x + (ta[0] / na) * k) * sx)} ${f((a.y + (ta[1] / na) * k) * sy)} ${f((b.x - (tb[0] / nb) * k) * sx)} ${f((b.y - (tb[1] / nb) * k) * sy)} ${f(b.x * sx)} ${f(b.y * sy)}`;
  });

  const dots: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (has(c, r)) dots.push([(2 * c + 1) * sx, (2 * r + 1) * sy]);
  return { width: cols * cell, height: rows * cellY, dots, d: `${d}Z` };
}

/** Cells of a diamond-shaped kolam, optionally with a round hole left in the middle. */
export const diamond = (n: number, hole = 0) => (c: number, r: number) => {
  const m = (n - 1) / 2, x = Math.abs(c - m), y = Math.abs(r - m);
  return x + y <= m && Math.max(x, y) >= hole;
};

/** Cells of a frame `thick` cells wide. */
export const frame = (cols: number, rows: number, thick = 1) => (c: number, r: number) =>
  c < thick || r < thick || c >= cols - thick || r >= rows - thick;
