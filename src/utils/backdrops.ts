// Halftone print backdrops shown behind page headers (see `page-backdrop` in global.css).
// Section pages get a tall print; utility and long-form pages get a short one,
// so the motif keeps a hierarchy instead of being stamped on every page.

export interface Backdrop {
  src: string;
  size: 'tall' | 'short';
}

const DIR = '/assets/images/halftone';
const tall = (name: string): Backdrop => ({ src: `${DIR}/${name}.webp`, size: 'tall' });
const short = (name: string): Backdrop => ({ src: `${DIR}/${name}.webp`, size: 'short' });

export const BACKDROPS = {
  home: tall('home-root-bridge'),
  blog: tall('blog-connaught-place'),
  about: tall('about-ladakh-monastery'),
  projects: tall('projects-kolkata-tram'),
  reads: tall('reads-kerala-houseboat'),
  archives: short('archives-temple-tank'),
  links: short('links-peacock'),
  tags: short('tags-naga-weaving'),
  notFound: short('notfound-rajasthan-desert'),
} satisfies Record<string, Backdrop>;

const POOL = ['post-kerala-hibiscus', 'post-jatayu-hills', 'post-prayer-flags'];

/** Stable pick from the pool, so a given post or read always gets the same print. */
export function pickBackdrop(key: string): Backdrop {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return short(POOL[hash % POOL.length]);
}
