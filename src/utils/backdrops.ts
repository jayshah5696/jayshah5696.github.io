// Halftone print backdrops shown behind page headers (see `page-backdrop` in global.css).
// Section pages get a tall print; utility and long-form pages get a short one,
// so the motif keeps a hierarchy instead of being stamped on every page. Home shows the whole print.

/** A soft ellipse on the print: centre x, centre y, radius x, radius y, strength. Fractions of the print, 0 to 1. */
type Spot = [x: number, y: number, rx: number, ry: number, strength?: number];

/** What moves in a print. Read by src/scripts/living-print.ts. */
export interface Life {
  /** Leaves, flags and cloth that move in the wind. */
  sway?: Spot[];
  /** Water that shimmers and takes rings from the pointer. */
  water?: Spot[];
  /** Clouds that drift. */
  air?: Spot[];
  /** Strength of the drifting mist, 0 to 1. */
  mist?: number;
  /** One thing that travels: centre, half size, then travel in thousandths of the print width. */
  mover?: [x: number, y: number, halfW: number, halfH: number, travelX: number, travelY: number];
  /** Lamps that glow at night: x, y, radius. At most four. */
  lamps?: [x: number, y: number, r: number][];
  /** At night. Kind (1 fireflies, 2 stars), top, bottom, then rarity from 0 to 1. */
  sparks?: [kind: 1 | 2, top: number, bottom: number, rarity: number];
}

export interface Backdrop {
  src: string;
  night: string;
  size: 'full' | 'tall' | 'short';
  /** Vertical focus of the print, 0 (top) to 100 (bottom). The strip crops around it. */
  focus: number;
  life: Life;
}

const DIR = '/assets/images/halftone';
const print = (size: Backdrop['size'], name: string, focus: number, life: Life): Backdrop => ({
  src: `${DIR}/${name}.webp`,
  night: `${DIR}/${name}-night.webp`,
  size,
  focus,
  life,
});

export const BACKDROPS = {
  // Focus values keep each print's subject (tram, houseboat, camel...) above the fade.
  home: print('full', 'home-root-bridge', 80, {
    sway: [[0.09, 0.14, 0.13, 0.26], [0.08, 0.55, 0.1, 0.2, 0.6], [0.08, 0.8, 0.13, 0.22], [0.65, 0.08, 0.13, 0.14], [0.76, 0.2, 0.09, 0.22, 0.8], [0.42, 0.64, 0.3, 0.16, 0.35], [0.4, 0.84, 0.28, 0.14, 0.6]],
    air: [[0.42, 0.1, 0.2, 0.16]],
    mist: 1,
    sparks: [1, 0.35, 0.95, 0.72],
  }),
  blog: print('tall', 'blog-connaught-place', 40, {
    sway: [[0.2, 0.18, 0.21, 0.3], [0.03, 0.82, 0.08, 0.2, 0.7], [0.53, 0.82, 0.12, 0.2, 0.5]],
    air: [[0.65, 0.2, 0.12, 0.18], [0.29, 0.66, 0.13, 0.14]],
    lamps: [[0.452, 0.52, 0.16], [0.236, 0.84, 0.08], [0.68, 0.4, 0.09], [0.83, 0.36, 0.12]],
  }),
  about: print('tall', 'about-ladakh-monastery', 40, {
    air: [[0.2, 0.1, 0.15, 0.13], [0.4, 0.28, 0.13, 0.13], [0.94, 0.2, 0.08, 0.08]],
    lamps: [[0.165, 0.36, 0.09], [0.27, 0.58, 0.07], [0.09, 0.27, 0.06]],
    sparks: [2, 0, 0.42, 0.62],
  }),
  projects: print('tall', 'projects-kolkata-tram', 100, {
    sway: [[0.13, 0.16, 0.2, 0.26], [0.36, 0.1, 0.12, 0.16], [0.26, 0.38, 0.08, 0.14, 0.8], [0.92, 0.66, 0.1, 0.18, 0.7], [0.92, 0.34, 0.1, 0.16, 0.5]],
    lamps: [[0.064, 0.62, 0.17], [0.7, 0.94, 0.13], [0.84, 0.94, 0.1]],
  }),
  reads: print('tall', 'reads-kerala-houseboat', 100, {
    sway: [[0.13, 0.14, 0.16, 0.22], [0.3, 0.14, 0.1, 0.18], [0.13, 0.46, 0.06, 0.1, 0.7], [0.07, 0.6, 0.07, 0.1, 0.7], [0.22, 0.6, 0.05, 0.08, 0.7], [0.29, 0.68, 0.04, 0.07, 0.7]],
    water: [[0.35, 0.97, 0.36, 0.08], [0.97, 0.97, 0.06, 0.08]],
    air: [[0.86, 0.28, 0.16, 0.24], [0.68, 0.46, 0.12, 0.12]],
    mover: [0.735, 0.85, 0.24, 0.2, 9, 1.6],
    lamps: [[0.76, 0.87, 0.1], [0.64, 0.87, 0.08], [0.89, 0.86, 0.07], [0.19, 0.86, 0.05]],
    sparks: [1, 0.55, 0.98, 0.8],
  }),
  archives: print('short', 'archives-temple-tank', 70, {
    sway: [[0.2, 0.42, 0.08, 0.16], [0.29, 0.45, 0.07, 0.14], [0.37, 0.46, 0.06, 0.12], [0.24, 0.03, 0.07, 0.12], [0.53, 0.52, 0.04, 0.09, 0.8], [0.61, 0.48, 0.04, 0.1, 0.8]],
    water: [[0.4, 0.96, 0.5, 0.1]],
    air: [[0.46, 0.28, 0.14, 0.22]],
    lamps: [[0.74, 0.72, 0.12], [0.5, 0.66, 0.08]],
    sparks: [1, 0.5, 0.95, 0.82],
  }),
  links: print('short', 'links-peacock', 50, {
    sway: [[0.35, 0.55, 0.22, 0.45, 0.55], [0.55, 0.2, 0.18, 0.22, 0.5], [0.85, 0.35, 0.18, 0.4, 0.6], [0.08, 0.25, 0.12, 0.3], [0.05, 0.65, 0.1, 0.22]],
  }),
  tags: print('short', 'tags-naga-weaving', 95, {
    sway: [[0.17, 0.05, 0.08, 0.14], [0.14, 0.84, 0.12, 0.14, 0.45]],
    air: [[0.17, 0.14, 0.13, 0.12], [0.45, 0.16, 0.14, 0.12], [0.88, 0.14, 0.12, 0.12]],
    mist: 0.9,
    lamps: [[0.2, 0.5, 0.07], [0.33, 0.6, 0.06], [0.55, 0.86, 0.1]],
  }),
  notFound: print('short', 'notfound-rajasthan-desert', 100, {
    air: [[0.62, 0.95, 0.3, 0.08, 0.7]],
    mover: [0.81, 0.88, 0.085, 0.16, 11, 1],
    lamps: [[0.3, 0.78, 0.08]],
    sparks: [2, 0, 0.5, 0.7],
  }),
} satisfies Record<string, Backdrop>;

const POOL: Backdrop[] = [
  print('short', 'post-kerala-hibiscus', 95, {
    sway: [[0.25, 0.22, 0.09, 0.18], [0.38, 0.3, 0.08, 0.16], [0.29, 0.5, 0.05, 0.1, 0.8], [0.08, 0.14, 0.13, 0.26], [0.86, 0.46, 0.06, 0.12, 0.8], [0.93, 0.62, 0.05, 0.1, 0.7]],
    water: [[0.3, 0.9, 0.4, 0.13], [0.94, 0.9, 0.1, 0.13]],
    air: [[0.8, 0.2, 0.2, 0.2], [0.42, 0.5, 0.1, 0.08]],
    mover: [0.7, 0.75, 0.24, 0.22, 9, 1.6],
    lamps: [[0.7, 0.75, 0.1], [0.12, 0.74, 0.06], [0.8, 0.75, 0.07]],
    sparks: [1, 0.55, 0.98, 0.8],
  }),
  print('short', 'post-jatayu-hills', 35, {
    sway: [[0.95, 0.88, 0.07, 0.14]],
    air: [[0.12, 0.34, 0.18, 0.2], [0.32, 0.46, 0.1, 0.1], [0.92, 0.12, 0.12, 0.14]],
    mist: 0.6,
    sparks: [2, 0, 0.45, 0.7],
  }),
  print('short', 'post-prayer-flags', 45, {
    sway: [[0.53, 0.88, 0.05, 0.08], [0.62, 0.84, 0.05, 0.08], [0.7, 0.77, 0.05, 0.09], [0.79, 0.66, 0.05, 0.1], [0.87, 0.54, 0.05, 0.12], [0.97, 0.42, 0.04, 0.12], [0.05, 0.12, 0.08, 0.2, 0.5], [0.37, 0.62, 0.05, 0.14, 0.4]],
    air: [[0.14, 0.08, 0.14, 0.1]],
    lamps: [[0.22, 0.52, 0.07], [0.36, 0.72, 0.05]],
    sparks: [2, 0, 0.35, 0.66],
  }),
];

/** Stable pick from the pool, so a given post or read always gets the same print. */
export function pickBackdrop(key: string): Backdrop {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return POOL[hash % POOL.length];
}
