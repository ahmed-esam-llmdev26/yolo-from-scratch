# YOLO from Scratch

An interactive course that explains how YOLO detects objects, one step at a time. Thirteen lessons, fourteen things to play with, no login and no framework.

**[Open the course →](https://yolo-from-scratch.pages.dev)**

![The course, lesson 6](docs/screenshots/lesson-06-nms.png)

Most YOLO material starts at the architecture and ends at `model.train()`. This one starts at a single pixel: what a filter does, why the image is cut into a grid, how a box is encoded, why duplicates appear and how NMS removes them, what the loss measures, and what mAP actually averages. Every idea gets a diagram you can drag, slide or step through, because watching a duplicate box get deleted explains NMS better than a paragraph does.

## The course

| # | Lesson | What you walk away with | Steps | Min |
|---|--------|------------------------|-------|-----|
| 1 | What object detection actually is | classification vs detection vs segmentation | 9 | 12 |
| 2 | Pixels, channels and convolutions | what the network sees, and how filters build features | 8 | 13 |
| 3 | From sliding windows to one forward pass | why one-shot detection exists, and what it costs | 8 | 13 |
| 4 | The grid: divide and conquer | cell responsibility and the output tensor | 8 | 13 |
| 5 | Anatomy of a prediction | cx, cy, w, h, confidence, classes | 8 | 14 |
| 6 | IoU and NMS | overlap, thresholds, duplicate removal | 8 | 13 |
| 7 | Anchors and multiple scales | priors, k-means anchors, anchor-free heads | 8 | 14 |
| 8 | The loss: how YOLO learns | box, objectness, class, label assignment | 8 | 15 |
| 9 | Training in practice | data, augmentation, splits, curves | 8 | 15 |
| 10 | Precision, recall and mAP | the three numbers every paper reports | 8 | 15 |
| 11 | The YOLO family tree | v1 → v2 → v3 → v4 → v5 → v8 → v11 → YOLO26 | 8 | 14 |
| 12 | Train your own detector | labels, `yolo train`, export | 8 | 14 |
| 13 | Build a mini-YOLO in PyTorch | a working single-scale detector, ~150 lines | 9 | 18 |

105 steps in total. Every lesson follows the same rhythm: a step you can play with, a worked example with the actual arithmetic, a "what breaks" note from real failure modes, and a question you answer before moving on.

## What a step looks like

Three blocks repeat across the course, because they are the three things that make an explanation stick.

- **Worked numbers.** Not "IoU measures overlap" but two real boxes, the intersection area, the union, and the ratio. Every lesson has at least one, and the arithmetic is checked.
- **What breaks.** The failure you will actually hit: anchors that do not fit your data, a validation split that leaks, class indices off by one, a loss that goes to NaN in ten steps. Written from the failure backwards.
- **Check yourself.** One question per lesson with a hidden answer, so you find out whether you understood it before the next lesson assumes you did.

## The interactive parts

- **Task switcher** — the same scene as classification, detection and segmentation
- **Pixel inspector** — read RGB values under your cursor, split the channels
- **Convolution explorer** — pick a kernel, drag the window, watch the feature map build
- **Sliding-window explorer** — a classifier scanning the image window by window, with the count that makes the case for one pass
- **Grid slider** — change the grid size and see which cell owns which object
- **Box encoder** — sliders for centre, size and confidence, with the live vector
- **IoU calculator** — two draggable boxes and a live overlap score
- **NMS stepper** — sort, keep, suppress, one step at a time
- **Anchor k-means** — iterate until three anchors settle on the data
- **Loss lab** — train one step and watch three loss terms fall
- **Augmentation playground** — flip, crop, jitter, mosaic
- **PR curve explorer** — a threshold slider that moves precision, recall and AP
- **YOLO timeline** — ten years of changes, clickable
- **Architecture diagram** — backbone, neck and heads with tensor shapes

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

There is no backend and no tracking. The build is about 171 KB of JavaScript (60 KB gzipped) plus 19 KB of CSS, with the two fonts self-hosted. Every diagram is SVG generated in code, so the page stays sharp on a phone and there is no canvas or WebGL context to lose.

## How it is built

Vanilla JavaScript modules and hand-written CSS on top of Vite. Every diagram is SVG generated in code; no canvas, no 3D, no chart library. The full file map, including what each file does and why, is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```
src/
  main.js            boot: theme, topbar, router
  router.js          hash routes -> home / lesson / about
  content/           the course itself, one file per lesson
  viz/               the interactive diagrams, one file per lab
  ui/                shell, lesson view, home, code blocks, DOM helpers
  styles/            tokens, base, layout, components
```

A lesson is data: a list of steps, each with text, a visualization name and props. Adding a lesson means writing one file and one import.

```js
{
  title: 'IoU: overlap divided by union',
  viz: 'iou',
  props: {},
  body: '<p>...</p>',
  code: { lang: 'python', source: '...' },
}
```

## Deploy

It is live at [yolo-from-scratch.pages.dev](https://yolo-from-scratch.pages.dev) on Cloudflare Pages (direct upload, `dist/` as the output).

The build is fully static, so anywhere works:

- **Cloudflare Pages** — direct upload of `dist/`, or build command `npm run build` with `dist` as the output directory
- **Vercel** — import the repo, framework preset Vite, no configuration
- **GitHub Pages** — `npm run build`, publish `dist/` (the router uses hashes, so no rewrite rules are needed)
- **Netlify** — build command `npm run build`, publish `dist`

## Sources

- Redmon et al., [You Only Look Once](https://arxiv.org/abs/1506.02640) (2015)
- Redmon & Farhadi, [YOLO9000](https://arxiv.org/abs/1612.08242) (2016)
- Redmon & Farhadi, [YOLOv3](https://arxiv.org/abs/1804.02767) (2018)
- Bochkovskiy et al., [YOLOv4](https://arxiv.org/abs/2004.10934) (2020)
- [Ultralytics documentation](https://docs.ultralytics.com/) — YOLOv5, YOLOv8, YOLO11, YOLO26
- [Ultralytics YOLO26 model page](https://docs.ultralytics.com/models/yolo26/)
- [COCO detection evaluation](https://cocodataset.org/#detection-eval)

## License

MIT — see [LICENSE](LICENSE).
