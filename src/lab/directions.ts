// One-line brief for each direction. a = line (kolam), b = cloth (block print, bandhani, rangoli), c = ink.
// d = the version merged from the owner's feedback. Projects has none: its `a` was picked as it is.
export const DIRECTIONS: Record<string, Record<'a' | 'b' | 'c', string> & { d?: string }> = {
  home: {
    a: 'Home as a doorstep at dawn: one line, never lifted, is drawn round every dot and round the portrait.',
    b: 'Home as a length of block-printed cloth: every door on the site is one printed block.',
    c: 'Home as one written page: no cards and no boxes, only a sentence, a brush and the work.',
    d: 'One dyed block for the name, one kolam line round the portrait, and plain paper for the rest.',
  },
  post: {
    a: 'Post as a manuscript: the kolam in the margin belongs to this slug alone, and it is drawn as you read.',
    b: 'Post as tied-and-dyed yardage: each section opens on its own cloth, knotted from its own heading.',
    c: 'Post as a first proof: the title takes the whole sheet, headings hang in the margin, one brush crosses the page.',
    d: 'A large title and one brush stroke, the reading thread in the margin, a thin tied ribbon at each section.',
  },
  reads: {
    a: 'Read as a small framed print: one line runs round the picture, the note hangs beside it.',
    b: 'Read as one stamp: the ten-petal mark of the reads page, pressed once, as large as the wall.',
    c: 'Read as a page with writing in the margin: the title is print, the note is by hand, a brush line joins them.',
    d: 'The title on one green cloth beside the living print, then the note by hand.',
  },
  projects: {
    a: 'Projects as one kolam: sixteen dots, sixteen things made, one line that goes round them all.',
    b: "Projects as a dyer's yard: every one is a cloth on the line, tied by hand, and no two knots match.",
    c: 'Projects as a wall of names: the newest is written largest, and the Indic names are inked by hand.',
  },
  about: {
    a: 'About as one thread: it leaves the portrait, passes every job and prize, and is still being drawn.',
    b: 'About as a rangoli at the door: the portrait is the dot in the middle, and four selves sit at its four corners.',
    c: 'About as four handwritten lines, each one underlined, then the plain record in small type.',
    d: 'One handwritten line that changes, with the brush redrawn under each turn.',
  },
};
