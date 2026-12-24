# Visual grammar

What each motif on jayshah.dev means, where it appears today, and where it is missing. The `/lab` studies are built only from this list.

The motifs come from two crafts. **Kolam** is a line drawn with rice flour round a grid of dots, usually at the doorstep in the morning. **Cloth** is block printing and tie-dye. A third thing, **ink**, is how the site signs its name. Each study letter takes one of them: `a` is line, `b` is cloth, `c` is ink.

## Motifs in the code today

| Motif | What it means | Where it is | Where it is missing |
| --- | --- | --- | --- |
| **Dot grid** (pulli): `kolam-dots`, page texture, `lattice-bindu-wm` | The points you place before you draw. Structure comes first. | Behind the sidebar and the page, and faintly on project cards | It never holds anything up. No layout is built on the dots. |
| **Kolam line**: `KolamDivider` | One line that goes round every dot and closes. Patience, and work that returns to its start. | A divider near the top or bottom of most pages | Always a small repeated tile, though since #97 it rings when you cross it. No page has a whole kolam, and no two pages have different ones. |
| **Bindu**: emblem centre, `kolam-diamond-node`, active nav mark | The point everything grows from. "You are here." | Nav, section headings, timelines | Never at the scale of a page, though the portrait is the obvious one. |
| **Double rail** (vav, the stepwell): `stepwell-spine` | Descent through time, one step at a time. | Sidebar edge, archives, reads, and the career list | Posts, where the reader really does descend. |
| **Rosette**: emblem `destination-mark`, 4 to 12 petals | Each section has its own flower: posts 6, projects 8, reads 10, about 12. | For 850ms inside a small emblem | Everywhere else. Few visitors will have noticed that the flowers differ. |
| **Stamp**: `@keyframes stamp` | A block pressed once. Arrival. | The emblem, on page load | No page content is ever stamped. |
| **Ink drawing**: `inkDrawJ`, `inkDrawS`, `retrace` | A hand signing its name, then going over it again. | The emblem | Headings, underlines, and the Indic names on the projects page. |
| **Handwriting**: Kavivanar | Jay speaking, not the site. | The rotating line on About | Notes on reads, which are also Jay speaking. |
| **Bandhani**: `Bandhani.astro`, one knot per read (added in #97) | Many small ties make one cloth. | The reads list | Single posts, notes and projects have no cloth of their own. |
| **Jali**: `Jali.astro`, one screen per project (added in #97) | Light through a pierced wall. | Project cards on home and projects | The studies use it on home `b`, set into the project tiles. |
| **Halftone print**: page headers and read images | A picture that has been through a press. Since #97 the headers move. | Most page headers, and reads | Read images have no frame from the same craft. |

The emblem holds much of this vocabulary in 72 pixels. The studies mainly take it out of the emblem and give it a page.

## How the living prints fit in

Since #97 every page opens with a halftone print that moves. The studies keep the same print and the same script (`src/scripts/living-print.ts`), one per page, through `src/lab/Print.astro`. Each family hangs it its own way:

- **a, line**: the print is the ground. It fades into the paper and the kolam is drawn below it. On reads, the kolam line frames it.
- **b, cloth**: the print is one more printed block: a tile, a hem, a cloth on the line, or the wall behind the stamp.
- **c, ink**: the print shows through one wide brush stroke.

The reads cloth, the ringing dividers and the reading thread from #97 are not in the studies. The cloth belongs to the reads list, which is not studied. The dividers and the thread stay as they are on the real pages.

## The merged set

The `d` pages follow one rule: **one dye per page**. Home and posts use terracotta and reads use green. About shows its four inks one at a time. No page has a flower round the portrait. The projects page keeps direction `a`, and the loop round a project now lights up and is the link.

The small living details of the real pages were reviewed one by one:

| Detail on the real pages | Merged set | Why |
| --- | --- | --- |
| Living print: wind, water, mist, night lamps, the push of the pointer | Kept on every page | It is the best motion on the site, and it answers the visitor. It moves for under five seconds, comes to rest, and wakes when the pointer moves over it. |
| The changing "I am" line | Kept on About, set large | It is the page's one idea. The brush now redraws under each turn, and the line pauses under the pointer. |
| Portrait and lead image grow slightly on hover | Kept on Home and About | Small, quick, and says "this opens". |
| Halo that turns slowly round the portrait | Kept on About | On Home the kolam line takes its place. |
| Lamp behind the jali that follows the pointer | Kept on Home | One light for the whole wall ties the four projects together. |
| Divider that rings when crossed | Kept | Its lines no longer fade in and out all the time. They are still until a pointer crosses them. The ring also used to jump at the end of its ring, on the live site too. That is fixed in `src/scripts/pluck.ts`. |
| Logo | Kept | It turns once and lights its bindu on load, then rests. Hover turns it again and retraces the J and the S. It used to loop for ever. |
| Reading thread that ties a knot at each section | Kept on posts | It is useful, and it is already a craft motif. |
| Titles that fly from a list to the post | Kept | It links two pages without decoration. |
| Sections that fade in on scroll | Left out | It is generic, and it delays reading. |

## What the studies add

Each addition is from the same crafts and fills a gap above.

| Addition | Why it belongs | File |
| --- | --- | --- |
| **A whole kolam**, one closed line per page, shaped by the slug | A kolam is redrawn each day and is never quite the same. A slug gives every page its own. The generator joins loops until one line remains, which is one of the classic kolam forms. | `src/lab/kolam.ts` |
| **Bandhani knots**: rings of tied dots on dyed cloth | The reads list shows data as knots on a canvas. The studies tie a pattern instead, seeded by a title or a heading, as static SVG that works with JavaScript off. The craft is Gujarati, and About opens with "Originally from Gujarat". | `src/lab/bandhani.ts` |
| **Two-block print**: a colour block, then an outline block slightly out of register | This is the emblem's petal path printed the way a block printer does it. The small misfit shows that a hand did it. | `src/lab/Rosette.astro` |
| **Solid dyed grounds**: terracotta, peacock, madder, indigo, turmeric | Existing accent tokens used as cloth instead of as text, darkened where white text needs AA contrast. | `src/lab/lab.css` |
| **Dry-brush stroke** | The emblem's ink line with bristles. It replaces boxes and rules in the `c` studies. | `src/lab/Ink.astro` |

## Motion

There are two durations, one step and two easings, all in `src/lab/lab.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--t-settle` | 450ms | A block coming to rest, a knot opening |
| `--t-draw` | 2600ms | A line being drawn |
| `--t-step` | 70ms | The gap between one block and the next |
| `--ease-settle` | `cubic-bezier(0.22, 1, 0.36, 1)` | With `--t-settle` |
| `--ease-draw` | `cubic-bezier(0.65, 0, 0.35, 1)` | With `--t-draw` |

A kolam is **drawn**, a block **lands**, a knot **opens**. No motif borrows another's motion. Hover has no motion at all: a link underlines at once. Each page has one signature. It uses only `transform`, `opacity` and `stroke-dashoffset`, and it runs in CSS, so it plays with JavaScript off. Motion comes to rest: the logo, the divider and the living print no longer loop. Two loops remain, both on About: the changing "I am" line and the very slow halo round the portrait. The living print is the one exception: it is a WebGL canvas, and without JavaScript the still print shows. With `prefers-reduced-motion` the page is simply finished: every line is drawn and every block is down.
