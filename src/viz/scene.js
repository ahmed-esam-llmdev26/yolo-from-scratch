import { group, rect, circle, path, line, text, C, W, H } from './kit.js';
import { s } from '../ui/dom.js';

/** The one street scene the course keeps coming back to. Coordinates are the ground truth. */
export const OBJECTS = [
  { id: 'car', label: 'car', box: [110, 392, 330, 148], color: C.cyan },
  { id: 'person', label: 'person', box: [598, 158, 96, 192], color: C.accent },
  { id: 'dog', label: 'dog', box: [752, 272, 118, 78], color: C.amber },
];

export const IMAGE = { x: 40, y: 30, w: 920, h: 560 };

export function streetScene({ dim = 0, showFrame = true } = {}) {
  const g = group({ opacity: dim ? 1 - dim * 0.55 : 1 });
  const { x, y, w, h } = IMAGE;

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#22303c"/>
      <stop offset="1" stop-color="#3d4d5c"/>
    </linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b3138"/>
      <stop offset="1" stop-color="#1d2228"/>
    </linearGradient>
    <clipPath id="frameClip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath>
    <radialGradient id="sun" cx="0.72" cy="0.34" r="0.5">
      <stop offset="0" stop-color="#ffcf8a" stop-opacity="0.55"/>
      <stop offset="0.5" stop-color="#ffb469" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#ffb469" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.46" r="0.78">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.45"/>
    </radialGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5d7183" stop-opacity="0"/>
      <stop offset="1" stop-color="#5d7183" stop-opacity="0.22"/>
    </linearGradient>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
  `;
  g.append(defs);

  const inner = group({ 'clip-path': 'url(#frameClip)' });
  const horizon = y + 260;

  inner.append(rect(x, y, w, horizon - y, { fill: 'url(#sky)' }));
  // late light behind the skyline
  inner.append(rect(x, y, w, horizon - y, { fill: 'url(#sun)' }));
  // skyline
  const buildings = [
    [60, 120, 110, 170], [180, 90, 80, 200], [270, 140, 130, 150], [410, 70, 100, 220],
    [520, 120, 90, 170], [620, 100, 140, 190], [770, 130, 90, 160], [870, 95, 100, 195],
  ];
  buildings.forEach(([bx, by, bw, bh], i) => {
    inner.append(rect(x + bx, y + by, bw, bh + 30, { fill: i % 2 ? '#1b232b' : '#212a33' }));
    for (let wy = by + 26; wy < by + bh; wy += 42) {
      for (let wx = bx + 14; wx < bx + bw - 16; wx += 34) {
        if ((wx + wy + i) % 3 === 0) inner.append(rect(x + wx, y + wy, 12, 16, { fill: '#8fa3b5', opacity: 0.25 }));
      }
    }
  });

  // atmospheric haze so the skyline sits behind the street
  inner.append(rect(x, horizon - 150, w, 150, { fill: 'url(#haze)' }));

  // sidewalk + road
  inner.append(rect(x, horizon, w, 62, { fill: '#4a5461' }));
  inner.append(rect(x, horizon + 62, w, h - 260 - 62, { fill: 'url(#road)' }));
  inner.append(line(x, horizon, x + w, horizon, { stroke: '#5d6a78', sw: 2, opacity: 0.6 }));
  for (let i = 0; i < 9; i += 1) {
    inner.append(rect(x + 40 + i * 105, horizon + 190, 56, 10, { fill: '#c9d3de', opacity: 0.35, rx: 3 }));
  }
  // curb shadow
  inner.append(rect(x, horizon + 62, w, 8, { fill: '#12171c', opacity: 0.5 }));

  // contact shadows: everything stands on the ground
  const groundShadow = (gx, gy, rx, ry, opacity = 0.4) =>
    inner.append(s('ellipse', { cx: gx, cy: gy, rx, ry, fill: '#05070a', opacity, filter: 'url(#soft)' }));
  groundShadow(x + 275, y + 528, 170, 22, 0.5);
  groundShadow(x + 645, y + 356, 44, 12, 0.45);
  groundShadow(x + 815, y + 356, 58, 14, 0.4);
  groundShadow(x + 808, y + 300, 62, 16, 0.4);
  groundShadow(x + 508, y + 300, 26, 8, 0.35);

  // tree on the right
  inner.append(rect(x + 800, horizon - 40, 16, 110, { fill: '#3a2f26' }));
  inner.append(circle(x + 808, horizon - 70, 54, { fill: '#33513a' }));
  inner.append(circle(x + 770, horizon - 40, 40, { fill: '#2c4733' }));
  inner.append(circle(x + 848, horizon - 36, 42, { fill: '#3a5b41' }));

  // street lamp
  inner.append(rect(x + 500, horizon - 120, 8, 190, { fill: '#39424c' }));
  inner.append(path(`M${x + 504} ${horizon - 120} q 0 -26 34 -26`, { stroke: '#39424c', sw: 8 }));
  inner.append(circle(x + 542, horizon - 148, 12, { fill: '#ffd98a', opacity: 0.8 }));

  // ---- car ----
  const [cx, cy, cw, ch] = [110, 392, 330, 148];
  const car = group({ transform: `translate(${x + cx} ${y + cy})` });
  car.append(rect(0, 42, cw, ch - 60, { fill: '#3fb6dd', rx: 20 }));
  car.append(path(`M42 ${46} q 26 -44 84 -46 h 92 q 52 4 74 46 z`, { fill: '#4fc6ea' }));
  car.append(rect(60, 12, 150, 34, { fill: '#16222b', rx: 8, opacity: 0.9 }));
  car.append(rect(70, 18, 62, 22, { fill: '#9fd8ea', rx: 4, opacity: 0.55 }));
  car.append(rect(146, 18, 56, 22, { fill: '#9fd8ea', rx: 4, opacity: 0.55 }));
  car.append(rect(0, 84, cw, 12, { fill: '#1b6d88', opacity: 0.5 }));
  car.append(circle(72, ch - 22, 30, { fill: '#15181c', stroke: '#4b5560', sw: 4 }));
  car.append(circle(72, ch - 22, 13, { fill: '#6b7682' }));
  car.append(circle(266, ch - 22, 30, { fill: '#15181c', stroke: '#4b5560', sw: 4 }));
  car.append(circle(266, ch - 22, 13, { fill: '#6b7682' }));
  car.append(rect(cw - 12, 62, 12, 16, { fill: '#ffe9a8', rx: 4 }));
  inner.append(car);

  // ---- person ----
  const [px, py] = [598, 158];
  const person = group({ transform: `translate(${x + px} ${y + py})` });
  person.append(circle(48, 22, 21, { fill: '#e7c9a8' }));
  person.append(path('M30 16 q18 -18 38 0 q-6 -22 -19 -22 q-13 0 -19 22 z', { fill: '#2b2620' }));
  person.append(rect(22, 46, 52, 78, { fill: '#c6f24e', rx: 16 }));
  person.append(rect(28, 60, 40, 50, { fill: '#b0d946', rx: 12 }));
  person.append(rect(26, 120, 18, 66, { fill: '#2f3a45', rx: 8 }));
  person.append(rect(52, 120, 18, 66, { fill: '#2f3a45', rx: 8 }));
  person.append(rect(18, 182, 28, 10, { fill: '#1d242b', rx: 5 }));
  person.append(rect(50, 182, 28, 10, { fill: '#1d242b', rx: 5 }));
  person.append(path('M24 54 q-14 22 -8 46', { stroke: '#c6f24e', sw: 14 }));
  person.append(path('M72 54 q16 20 10 44', { stroke: '#c6f24e', sw: 14 }));
  inner.append(person);

  // ---- dog ----
  const [dx, dy] = [752, 272];
  const dog = group({ transform: `translate(${x + dx} ${y + dy})` });
  dog.append(rect(18, 34, 74, 34, { fill: '#c98a4b', rx: 17 }));
  dog.append(circle(96, 28, 22, { fill: '#d99a58' }));
  dog.append(path('M84 12 q6 -18 16 -2 z', { fill: '#a9703a' }));
  dog.append(circle(104, 24, 4, { fill: '#241b13' }));
  dog.append(rect(24, 62, 12, 16, { fill: '#a9703a', rx: 5 }));
  dog.append(rect(70, 62, 12, 16, { fill: '#a9703a', rx: 5 }));
  dog.append(path('M18 40 q-18 -8 -12 -22', { stroke: '#c98a4b', sw: 10 }));
  inner.append(dog);

  // rim light along the roof of the car and the shoulders of the person
  inner.append(path(`M${x + 152} ${y + 438} q 26 -44 84 -46 h 92 q 52 4 74 46`, { stroke: '#bfeeff', sw: 2, opacity: 0.5 }));

  inner.append(rect(x, y, w, h, { fill: 'url(#vignette)' }));

  g.append(inner);

  if (showFrame) {
    g.append(rect(x, y, w, h, { stroke: C.line, sw: 2, rx: 14 }));
    // viewfinder corners
    const corner = (cxp, cyp, sx, sy) =>
      path(`M${cxp + 22 * sx} ${cyp} h ${-18 * sx} v ${18 * sy}`, { stroke: C.faint, sw: 3, opacity: 0.7 });
    g.append(corner(x + 4, y + 4, 1, 1), corner(x + w - 4, y + 4, -1, 1), corner(x + 4, y + h - 4, 1, -1), corner(x + w - 4, y + h - 4, -1, -1));
  }

  return g;
}

export function imageRect() {
  return IMAGE;
}

export function toImageSpace(box) {
  return [IMAGE.x + box[0], IMAGE.y + box[1], box[2], box[3]];
}
