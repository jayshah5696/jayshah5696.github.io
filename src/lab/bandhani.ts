// Bandhani: cloth pinched and tied with thread before dyeing. Each tie leaves an undyed ring with a dyed heart.
// Knots are grouped the way dyers name them: ekdali (1), trikunti (3), chaubundi (4), satbandi (7).
import { hash, rng } from './kolam';

const CLUSTERS: [number, number][][] = [
  [[0, 0]],
  [[0, -1], [-0.95, 0.75], [0.95, 0.75]],
  [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0]],
  [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) * 1.75, Math.sin((i * Math.PI) / 3) * 1.75] as [number, number])],
];

export interface Cloth {
  width: number;
  height: number;
  /** Knots split into rings from the centre out. Each is a path of zero-length strokes: round caps draw the dots. */
  waves: string[];
}

interface ClothOptions {
  seed: string;
  width: number;
  height: number;
  /** Distance between clusters. */
  pitch?: number;
  knot?: number;
  waves?: number;
  /** Centre of the pattern as fractions of the cloth. */
  centre?: [number, number];
}

/** A field of knots around one centre: a satbandi rosette, then rings and diamonds chosen by the seed. */
export function cloth({ seed, width, height, pitch = 26, knot = 5, waves = 6, centre = [0.5, 0.5] }: ClothOptions): Cloth {
  const random = rng(hash(seed));
  const cx = width * centre[0], cy = height * centre[1];
  const round = random() < 0.5; // rings or diamonds
  const plan = Array.from({ length: 9 }, () => 1 + Math.floor(random() * 3));
  const every = 2 + Math.floor(random() * 2);
  const reach = Math.max(cx, width - cx, 1) + Math.max(cy, height - cy) * 0.4;
  const out = Array.from({ length: waves }, () => '');
  const cols = Math.ceil(width / pitch) + 2, rows = Math.ceil(height / pitch) + 2;
  for (let r = -rows; r <= rows; r++) {
    for (let c = -cols; c <= cols; c++) {
      const x = cx + (c + (r % 2 ? 0.5 : 0)) * pitch, y = cy + r * pitch * 0.86;
      if (x < knot * 2 || y < knot * 2 || x > width - knot * 2 || y > height - knot * 2) continue;
      const dist = round ? Math.hypot(x - cx, y - cy) : Math.abs(x - cx) + Math.abs(y - cy);
      const ring = Math.round(dist / pitch);
      if (ring && ring % every === every - 1) continue; // bare dyed ground between rings
      const kind = ring === 0 ? 3 : plan[Math.floor(ring / every) % plan.length] % 3;
      const wave = Math.min(waves - 1, Math.floor((dist / reach) * waves));
      for (const [ox, oy] of CLUSTERS[kind]) out[wave] += `M${(x + ox * knot).toFixed(1)} ${(y + oy * knot).toFixed(1)}h0`;
    }
  }
  return { width, height, waves: out.filter(Boolean) };
}
