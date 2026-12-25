# Visual grammar

What each motif on jayshah.dev means and where it is used. Pull new decoration from this list.

The motifs come from two crafts. **Kolam** is a line drawn with rice flour round a grid of dots, usually at the doorstep in the morning. **Cloth** is block printing and tie-dye. A third thing, **ink**, is how the site signs its name.

| Motif | What it means | Where it is |
| --- | --- | --- |
| **Dot grid** (pulli): `kolam-dots`, page texture | The points you place before you draw. | Behind the sidebar and the page |
| **Kolam line**: `Kolam.astro`, `KolamDivider.astro` | One line that goes round every dot and closes. | Round the portrait on home, round every project on `/projects/`, dividers |
| **Bindu**: emblem centre, `kolam-diamond-node`, active nav mark | The point everything grows from. "You are here." | Nav, contents lists, timelines |
| **Double rail** (vav, the stepwell): `stepwell-spine` | Descent through time, one step at a time. | Sidebar edge, archives, reads, the reading thread in posts |
| **Rosette**: emblem `destination-mark`, 4 to 12 petals | Each section has its own flower. | For 850ms inside the emblem |
| **Ink stroke**: `Ink.astro` | A hand signing its name, then going over it again. | Under a post title, beside a read, under the line on About |
| **Handwriting**: Kavivanar | Jay speaking, not the site. | The line on About, the opening of a read when it is short (160 characters or fewer) |
| **Bandhani**: `Bandhani.astro` | Many small ties make one cloth. | The reads list |
| **Jali**: `Jali.astro` | Light through a pierced wall. | Projects on home and tag pages |
| **Halftone print**: `Print.astro`, page headers | A picture that has been through a press. | One per page, from `src/utils/backdrops.ts` |

## The art-directed pages

Home, About, Projects, posts and reads use `CraftLayout.astro` and `src/styles/craft.css`.

- **One dye per page.** Home, projects and posts use terracotta, reads use green. About shows its four inks one at a time.
- **One signature per page.** Home draws a ring round the portrait. Projects draws one line round everything. A post has a brush stroke and the reading thread. A read has a stroke down the side. About changes its line.
- **The picture opens the page.** It fades into the paper and the title rises out of it (`ground`). On a read it stands beside the title, or above it on a phone (`tile`). Never put it between a title and its text: there it interrupts.

## Motion

- Motion comes to rest. Nothing on these pages loops. The header print moves for under five seconds and wakes under the pointer. The line on About plays its four phrases once, about 13 seconds, and stays on the first.
- Animate only `transform`, `opacity` and `stroke-dashoffset`. There are two exceptions: the living print is a WebGL canvas, and the reading thread also moves a clip path. For ink that moves while the reader may scroll, use transforms: `stroke-dashoffset` repaints on the main thread.
- With reduced motion, with JavaScript off, and on paper, the page is simply finished.
- Hover answers at once. It has no delay.
