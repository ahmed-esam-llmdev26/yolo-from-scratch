# Architecture

One static page. No backend, no database, no analytics. The whole course is a data set that a small runtime renders.

![Architecture](architecture.svg)

## The shape of the app

`index.html` loads `src/main.js`. That file applies the saved theme, renders the top bar and hands the rest to the router.

The router reads the hash and picks one of three views:

| Hash | View |
|------|------|
| `#/` | home: hero, the four phases, every lesson |
| `#/lesson/<n>/<step>` | the lesson view at a specific step |
| `#/about` | what the course is, how it is built, sources |

Because routing is hash-based, every step has a stable URL that can be shared, and the site needs no server-side rewrite rules.

## Files, and what each one does

### Entry

- `index.html` — document shell, meta tags, font preloads, mount point.
- `src/main.js` — imports the stylesheets, initialises the theme, builds the top bar, starts the router.
- `vite.config.js` — relative base so the build works from any subdirectory, ES2020 target.

### Routing and state

- `src/router.js` — parses the hash, keeps one live view, updates the top bar, and reuses the lesson view when only the step changes.
- `src/ui/store.js` — progress in `localStorage`: the furthest step reached per lesson, plus the last visited step. No account, no sync.

### The course content

- `src/content/course.js` — imports the thirteen lessons, declares the four phases, exposes `totalMinutes()`.
- `src/content/lessons/l01-…js` … `l13-…js` — one file per lesson. Each exports a plain object: number, phase, title, summary, minutes, and a list of steps. A step carries its text as HTML, the name of the visualization it wants, props for that visualization, an optional "try it" line and an optional code block.

This is the important design decision: lessons are data, not components. Writing lesson fourteen means writing one object and adding one import. No routing, layout or styling changes.

### Rendering

- `src/ui/shell.js` — the top bar: brand, breadcrumb, progress, theme switch, contents button on mobile.
- `src/ui/home.js` — hero, phase cards, lesson index.
- `src/ui/lesson.js` — the three-column shell: course outline, visualization stage, explanation panel with the step navigator. Owns keyboard navigation, step dots, completion marking and the mobile drawer.
- `src/ui/about.js` — the about page and the source list.
- `src/ui/codeblock.js` — a small tokenizer (comments, strings, numbers, keywords) and a copy button. No highlighting library.
- `src/ui/dom.js` — `h()` and `s()` helpers for HTML and SVG, plus the shared controls: sliders, segmented buttons, readouts.
- `src/ui/theme.js` — dark by default, light on request, remembered per browser.

### Visualizations

Every lab is a factory: it receives props and returns an element (optionally with a `destroy` for timers).

- `src/viz/kit.js` — the shared SVG vocabulary: root, rect, text, line, path, box with label, grid lines, plus IoU, intersection and pointer-to-viewBox maths.
- `src/viz/scene.js` — the street scene used across lessons, and the ground-truth boxes that go with it. One scene, many lessons: the car you meet in lesson 1 is the car NMS suppresses in lesson 6.
- `src/viz/*.js` — one file per lab: task switcher, pixel inspector, convolution explorer, grid, box encoder, IoU, NMS, anchors, loss, metrics, timeline, architecture, sliding window, augmentation.
- `src/viz/index.js` — the name → factory registry.

### Styles

- `tokens.css` — colours, spacing, typography, the light theme overrides, and the two self-hosted fonts.
- `base.css` — reset, typography defaults, focus styles, reduced motion.
- `layout.css` — the top bar, home page, and the three-column lesson grid with its mobile fallback.
- `components.css` — buttons, outline, panels, code blocks, step navigator, controls, timeline.

## Rendering model

The lesson view is the only stateful view. Changing a step re-mounts the visualization and re-renders the panel; changing the lesson rebuilds the shell. Progress is written as soon as a step is shown, so a refresh or a shared link lands exactly where the reader was.

Visualizations own their own state and re-render their SVG subtree on interaction. Nothing is virtual-DOM diffed; at this size, redrawing a few hundred SVG nodes per interaction is faster and much simpler.

## Performance notes

- The production bundle is ~106 KB of JavaScript (38 KB gzipped) and 19 KB of CSS. Fonts are two woff2 files, self-hosted.
- No images: every diagram is SVG generated at runtime, so the page stays sharp on any screen and the payload stays small.
- On mobile the stage is sticky at the top and the explanation scrolls under it, so the diagram stays visible while reading.
