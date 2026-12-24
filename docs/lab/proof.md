# Proof

All 15 directions and the four merged pages (`d`) pass every check, so none was dropped. Two bugs surfaced on the way, and both are fixed: see [What the tests caught](#what-the-tests-caught).

## Metrics

| Page | CLS 1440 | CLS 390 | Blocking ms 1440 | Blocking ms 390 | Long tasks in scroll | p95 frame ms | Late frames | Lost frames | Contrast boxes | Lowest contrast margin | Nav and footer pixels changed | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home, today | 0.0007 | 0.0006 | 72 | 67 | 0 | 16.8 | 1.2% | 0.0% |  |  |  | reference |
| home/a | 0.0000 | 0.0000 | 57 | 26 | 0 | 16.8 | 0.0% | 0.0% | 248 | 5.18 of 4.5 needed | 0 | **pass** |
| home/b | 0.0000 | 0.0000 | 89 | 73 | 0 | 16.8 | 0.0% | 0.0% | 250 | 5.63 of 4.5 needed | 0 | **pass** |
| home/c | 0.0000 | 0.0000 | 43 | 47 | 0 | 16.8 | 0.6% | 0.0% | 238 | 5.19 of 4.5 needed | 0 | **pass** |
| home/d | 0.0000 | 0.0000 | 27 | 18 | 0 | 16.8 | 0.0% | 0.2% | 256 | 5.15 of 4.5 needed | 0 | **pass** |
| post, today | 0.0005 | 0.0136 | 126 | 121 | 0 | 16.8 | 0.6% | 0.1% |  |  |  | reference |
| post/a | 0.0000 | 0.0000 | 92 | 87 | 0 | 16.8 | 0.0% | 0.0% | 1646 | 4.99 of 4.5 needed | 0 | **pass** |
| post/b | 0.0000 | 0.0000 | 95 | 84 | 0 | 16.8 | 0.0% | 0.0% | 1554 | 4.99 of 4.5 needed | 0 | **pass** |
| post/c | 0.0000 | 0.0000 | 93 | 89 | 0 | 16.8 | 0.0% | 0.0% | 1592 | 4.99 of 4.5 needed | 0 | **pass** |
| post/d | 0.0000 | 0.0000 | 62 | 57 | 0 | 16.8 | 0.0% | 0.0% | 1542 | 4.73 of 4.5 needed | 0 | **pass** |
| reads, today | 0.0001 | 0.0079 | 43 | 42 | 0 | 16.7 | 0.0% | 0.0% |  |  |  | reference |
| reads/a | 0.0000 | 0.0000 | 51 | 18 | 0 | 16.8 | 0.0% | 0.0% | 130 | 4.76 of 4.5 needed | 0 | **pass** |
| reads/b | 0.0000 | 0.0000 | 51 | 16 | 0 | 16.7 | 0.0% | 0.0% | 144 | 5.92 of 4.5 needed | 0 | **pass** |
| reads/c | 0.0000 | 0.0000 | 38 | 14 | 0 | 16.8 | 0.0% | 0.0% | 134 | 5.19 of 4.5 needed | 0 | **pass** |
| reads/d | 0.0000 | 0.0000 | 11 | 0 | 0 | 16.8 | 0.0% | 0.0% | 142 | 5.92 of 4.5 needed | 0 | **pass** |
| projects, today | 0.0006 | 0.0039 | 61 | 80 | 0 | 16.8 | 3.5% | 0.0% |  |  |  | reference |
| projects/a | 0.0001 | 0.0004 | 16 | 8 | 0 | 16.8 | 0.0% | 0.0% | 320 | 5.15 of 4.5 needed | 0 | **pass** |
| projects/b | 0.0000 | 0.0000 | 92 | 46 | 0 | 16.8 | 0.0% | 0.0% | 358 | 5.19 of 4.5 needed | 0 | **pass** |
| projects/c | 0.0000 | 0.0000 | 100 | 71 | 0 | 16.8 | 0.0% | 0.0% | 256 | 5.19 of 4.5 needed | 0 | **pass** |
| about, today | 0.0049 | 0.0348 | 76 | 64 | 0 | 16.8 | 0.0% | 0.1% |  |  |  | reference |
| about/a | 0.0000 | 0.0000 | 70 | 34 | 0 | 16.8 | 0.6% | 0.0% | 314 | 4.73 of 4.5 needed | 0 | **pass** |
| about/b | 0.0000 | 0.0000 | 53 | 41 | 0 | 16.8 | 0.0% | 0.0% | 300 | 4.73 of 4.5 needed | 0 | **pass** |
| about/c | 0.0000 | 0.0000 | 57 | 62 | 0 | 16.8 | 0.0% | 0.0% | 274 | 4.73 of 4.5 needed | 0 | **pass** |
| about/d | 0.0000 | 0.0000 | 31 | 17 | 0 | 16.8 | 0.0% | 0.0% | 278 | 4.73 of 4.5 needed | 0 | **pass** |

"Today" rows are the real pages from `master`, measured the same way. They are here for reference, not for judgement.

**How to read it.** Each figure is the median of three loads on a 4x CPU throttle, except CLS, which is the worst of the three. The page loads, sits for 3 seconds while the signature plays, then scrolls with the wheel for 3 seconds. "Late frames" took longer than 25ms on the main thread. "Lost frames" were dropped by the compositor, taken from a Chrome trace. Third-party requests were blocked, and the browser was headless on a desktop computer. No real phone was tested. The computer has an AMD Radeon 780M, and Chrome was told to use it. Without that flag Chrome emulates WebGL on the CPU, and the real pages, whose header prints use WebGL, look far slower than they are. The studies now carry the same moving prints, so this matters for them too.

**Limits, set before the results were read:** CLS 0.01, blocking time 200ms, no long task while scrolling, 1% lost frames, and a p95 frame of 17.5ms. For comparison, Core Web Vitals calls a CLS of 0.1 good. Late frames have no limit of their own.

**Negative control.** With `FAULT=1` the script blocks the main thread and pushes the page down. Both pages tried that way failed: home/a with a CLS of 0.11, 10 long tasks and a p95 frame of 67ms, about/b with a CLS of 0.11, 10 long tasks and a p95 frame of 67ms.

## Nav and footer

152 comparisons, 0 pixels changed: 19 pages, 390 and 1440 wide, light and dark, nav and footer each. The base is a build of `9eb13e1` on `master` (#97). The same method comparing that build with itself also gives 120 comparisons and 0 pixels.

The diff compares the resting state, with three things switched off on both sides:

- The paper texture on `<body>`. It repeats every few pixels, and footers sit at different heights, so it falls out of step behind them.
- Page content. The mobile bar is translucent, so whatever sits under it shows through. In use, a dyed hero will tint the bar.
- Animation and transitions.

The moving print itself is a WebGL canvas and is measured in the frame figures above. The studies use `navPath()` to tell the shared nav which real page it is on. On real pages it returns the path unchanged.

## Contrast

9,976 text boxes, 0 below WCAG AA: 19 pages, both widths, both themes. The script measures text colour against the pixels behind the text, so text over petals, cloth and prints is covered. Sticky boxes are unpinned first, so the script looks where the text is, and closed folds are opened. The Copy button on code blocks appears only on hover and was not measured.

## Cost of an idle page

The logo, the divider and the living print used to move for ever. They now come to rest. This is processor time while nobody touches the page, as a share of one core, over 5 seconds, starting 7 seconds after load. One run each, at 1440 wide.

| Page | Before | After |
| --- | --- | --- |
| Real home, top | 19.4% | 8.6% |
| Real post, middle | 18.2% | 0.0% |
| Merged home, top | 20.0% | 0.0% |
| Merged post, middle | 14.3% | 0.2% |

The two merged "before" figures come from an earlier run of the previous build. The 8.6% left on the real home page is most likely the slow halo round the portrait, the one loop still running there. The merged home does not have it.

## What the tests caught

- **Four scroll signatures did not play** (post/a, projects/b, projects/c, about/a). The CSS minifier folds `animation-timeline` into the `animation` shorthand, and Chrome then drops the whole declaration. The timelines now go through a custom property, and `tests/lab.spec.ts` fails if a page has no running motion.
- **reads/b shifted on mobile**, with a CLS of 0.0151, because Fira Code arrived after the first paint. The studies now preload it. post/c had the same fault with the italic face, at 0.0084, and has the same fix.
- **about/d lost 2.1% of its frames at 390** once the other loops were at rest, against a limit of 1%. The brush under the changing line was drawn by `stroke-dashoffset`, which repaints on the main thread. It is now revealed by transforms, and loses none.

## Run it again

Serve a build of `master` on port 4801 and a build of this branch on port 4802, then:

```sh
node scripts/lab/diff-shared.mjs diff.json
CONTROL=1 node scripts/lab/diff-shared.mjs control.json
node scripts/lab/contrast.mjs contrast.json
node scripts/lab/perf.mjs perf.json 3
FAULT=1 node scripts/lab/perf.mjs fault.json 1 home/a
LAB_URL=http://localhost:4802 pnpm exec playwright test tests/lab.spec.ts
node scripts/lab/film.mjs films
node scripts/lab/compare.mjs films
```
