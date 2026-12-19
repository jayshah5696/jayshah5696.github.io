// Halftone print backdrops shown behind page headers (see `page-backdrop` in global.css).
// Section pages get a tall print; utility and long-form pages get a short one,
// so the motif keeps a hierarchy instead of being stamped on every page.

export interface Backdrop {
  src: string;
  night?: string;
  size: 'tall' | 'short';
  /** Vertical focus of the print, 0 (top) to 100 (bottom). The strip crops around it. */
  focus: number;
}

const DIR = '/assets/images/halftone';
const tall = (name: string, focus = 50): Backdrop => ({ src: `${DIR}/${name}.webp`, size: 'tall', focus });
const short = (name: string, focus = 50): Backdrop => ({ src: `${DIR}/${name}.webp`, size: 'short', focus });

function paired(print: Backdrop): Backdrop {
  return { ...print, night: print.src.replace('.webp', '-night.webp') };
}

export const BACKDROPS = {
  // Focus values keep each print's subject (tram, houseboat, camel...) above the fade.
  home: paired(tall('home-root-bridge', 80)),
  blog: tall('blog-connaught-place', 40),
  about: paired(tall('about-ladakh-monastery', 40)),
  projects: paired(tall('projects-kolkata-tram', 100)),
  reads: paired(tall('reads-kerala-houseboat', 100)),
  archives: paired(short('archives-temple-tank', 70)),
  links: short('links-peacock'),
  tags: short('tags-naga-weaving', 95),
  notFound: short('notfound-rajasthan-desert', 100),
} satisfies Record<string, Backdrop>;

const POOL: [string, number][] = [
  ['post-kerala-hibiscus', 95],
  ['post-jatayu-hills', 35],
  ['post-prayer-flags', 45],
];

/** Stable pick from the pool, so a given post or read always gets the same print. */
export function pickBackdrop(key: string): Backdrop {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return short(...POOL[hash % POOL.length]);
}
