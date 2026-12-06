import { s } from '../ui/dom.js';
import { projector, box, slab, grid, label, glow, blurFilter, footprint } from './iso.js';

/**
 * The street scene, drawn in isometric space.
 *
 * The flat vector street was readable but had no depth; the rest of the site
 * already speaks this language, so the scene the labs work on is built from
 * the same extruded primitives as the hero.
 */

export const ISO_W = 1000;
export const ISO_H = 620;

const SCALE = 50;
const OX = 500;
const OY = 250;

/** Lit windows on the two faces a building shows the camera. */
function windows(project, { x, y, z = 0, w, d, h }, { cols = 2, rows = 3 } = {}) {
  const g = s('g', {});
  const quad = (pts) =>
    s('path', {
      d: pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z',
      fill: 'var(--amber)',
      opacity: 0.26,
      stroke: 'none',
    });
  const padX = 0.14;
  const cellW = (w - padX * (cols + 1)) / cols;
  const cellH = (h * 0.78 - 0.34 * (rows + 1)) / rows;
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      if ((c * 3 + r * 5) % 4 === 1) continue;
      const fx = x + padX + c * (cellW + padX);
      const fz = z + 0.34 + r * (cellH + 0.34);
      // right face (y fixed)
      g.append(quad([project(fx, y + d, fz), project(fx + cellW, y + d, fz), project(fx + cellW, y + d, fz + cellH), project(fx, y + d, fz + cellH)]));
      // left face (x fixed)
      const fy = y + padX + c * (cellW + padX);
      g.append(quad([project(x, fy, fz), project(x, fy + cellW, fz), project(x, fy + cellW, fz + cellH), project(x, fy, fz + cellH)]));
    }
  }
  return g;
}

export function isoScene({ mode = 'classify', dim = 0, picked = null } = {}) {
  const project = projector({ scale: SCALE, ox: OX, oy: OY });
  const root = s('g', { opacity: dim ? 1 - dim * 0.5 : 1 });
  root.append(blurFilter('iso-street-blur', 70));
  const sd = s('defs', {});
  const sf = s('filter', { id: 'iso-shadow', x: '-60%', y: '-60%', width: '220%', height: '220%' });
  sf.append(s('feGaussianBlur', { stdDeviation: 7 }));
  sd.append(sf);
  root.append(sd);

  const shadow = (cx, cy, rx) => {
    const p0 = project(cx, cy, 0);
    return s('ellipse', {
      cx: p0.X,
      cy: p0.Y,
      rx,
      ry: rx * 0.42,
      fill: '#000',
      opacity: 0.45,
      filter: 'url(#iso-shadow)',
    });
  };

  // the ground the whole scene sits on
  root.append(slab(project, { x: -0.4, y: -0.4, z: -0.22, w: 12.8, d: 12.8, h: 0.22, color: 'var(--line)' }));
  root.append(grid(project, { x: 0, y: 0, z: 0, w: 12, d: 12, cols: 12, rows: 12, color: 'var(--line)', opacity: 0.5 }));

  // buildings along the far edge
  const buildings = [
    { x: 0.6, y: 0.6, w: 2.6, d: 2.4, h: 3.4, tone: 0.5 },
    { x: 3.8, y: 0.9, w: 2.2, d: 2.0, h: 4.4, tone: 0.62 },
    { x: 6.6, y: 0.5, w: 2.0, d: 2.6, h: 2.9, tone: 0.44 },
    { x: 9.0, y: 1.1, w: 2.4, d: 2.2, h: 3.8, tone: 0.56 },
  ];
  for (const b of buildings) {
    const tone = `color-mix(in srgb, var(--text) ${Math.round(b.tone * 24)}%, var(--surface-3))`;
    root.append(box(project, { ...b, color: tone }));
    root.append(
      box(project, { x: b.x - 0.06, y: b.y - 0.06, z: b.h, w: b.w + 0.12, d: b.d + 0.12, h: 0.16, color: tone })
    );
    root.append(windows(project, b, { cols: 2, rows: Math.max(2, Math.round(b.h * 0.9)) }));
  }

  // asphalt: the strip the car drives on
  const asphalt = footprint(project, { x: 0, y: 5.9, z: 0.012, w: 12, d: 3.9 });
  root.append(
    s('path', {
      d: asphalt.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z',
      fill: 'var(--bg)',
      opacity: 0.72,
      stroke: 'var(--line)',
      'stroke-width': 1.2,
    })
  );

  // road markings: dashes along the middle of the street
  for (let i = 0; i < 6; i += 1) {
    const x = 1.2 + i * 1.8;
    root.append(
      s('path', {
        d: (() => {
          const a = project(x, 7.85, 0.02);
          const b = project(x + 0.95, 7.85, 0.02);
          return `M${a.X.toFixed(1)} ${a.Y.toFixed(1)} L${b.X.toFixed(1)} ${b.Y.toFixed(1)}`;
        })(),
        stroke: 'var(--text-faint)',
        'stroke-width': 3,
        'stroke-linecap': 'round',
        opacity: 0.5,
      })
    );
  }

  // the car: body, cabin, glass band, wheels
  root.append(shadow(4.4, 7.3, 74));
  const car = s('g', {});
  car.append(box(project, { x: 2.6, y: 6.4, z: 0.12, w: 3.6, d: 1.9, h: 0.62, color: 'var(--cyan)' }));
  car.append(box(project, { x: 3.25, y: 6.85, z: 0.74, w: 2.05, d: 1.25, h: 0.5, color: 'var(--cyan)' }));
  car.append(box(project, { x: 3.4, y: 6.95, z: 0.92, w: 1.75, d: 1.05, h: 0.3, color: 'var(--bg)', opacity: 0.55 }));
  for (const [wx, wy] of [[2.9, 6.5], [5.6, 6.5], [2.9, 8.1], [5.6, 8.1]]) {
    car.append(box(project, { x: wx, y: wy, z: 0, w: 0.5, d: 0.22, h: 0.4, color: 'var(--text)', opacity: 0.35 }));
  }
  root.append(car);

  // the person: legs, coat, head
  root.append(shadow(8.5, 5.7, 26));
  const person = s('g', {});
  person.append(box(project, { x: 8.24, y: 5.44, z: 0, w: 0.3, d: 0.3, h: 0.55, color: 'var(--text)', opacity: 0.4 }));
  person.append(box(project, { x: 8.24, y: 5.84, z: 0, w: 0.3, d: 0.3, h: 0.55, color: 'var(--text)', opacity: 0.4 }));
  person.append(box(project, { x: 8.2, y: 5.44, z: 0.55, w: 0.62, d: 0.72, h: 0.85, color: 'var(--accent)' }));
  const head = project(8.5, 5.8, 1.62);
  person.append(s('circle', { cx: head.X, cy: head.Y, r: 12, fill: 'var(--accent)', opacity: 0.95 }));
  root.append(person);

  // the tree: trunk and a stack of canopy blocks
  root.append(shadow(6.6, 4.6, 40));
  const tree = s('g', {});
  tree.append(box(project, { x: 6.45, y: 4.45, z: 0, w: 0.3, d: 0.3, h: 1.15, color: 'var(--amber)', opacity: 0.75 }));
  tree.append(box(project, { x: 5.95, y: 3.95, z: 1.1, w: 1.3, d: 1.3, h: 0.55, color: 'var(--green)' }));
  tree.append(box(project, { x: 6.15, y: 4.15, z: 1.62, w: 0.95, d: 0.95, h: 0.5, color: 'var(--green)' }));
  tree.append(box(project, { x: 6.35, y: 4.35, z: 2.1, w: 0.6, d: 0.6, h: 0.4, color: 'var(--green)' }));
  root.append(tree);

  if (mode === 'detect') {
    root.append(label(project, [4.4, 7.3, 1.5], 'car 0.96', { dx: -110, dy: -30, color: 'var(--cyan)' }));
    root.append(label(project, [8.5, 5.7, 1.6], 'person 0.93', { dx: 60, dy: -60, color: 'var(--accent)' }));
    root.append(label(project, [6.6, 5.0, 2.2], 'tree 0.88', { dx: 80, dy: 20, color: 'var(--green)' }));
  }

  if (mode === 'segment') {
    for (const [x, y, w, d, color] of [
      [2.4, 6.2, 4.0, 2.3, 'var(--cyan)'],
      [7.9, 5.1, 1.1, 1.1, 'var(--accent)'],
      [5.7, 3.7, 1.8, 1.8, 'var(--green)'],
    ]) {
      const g = footprint(project, { x, y, z: 0.02, w, d });
      root.append(
        s('path', {
          d: g.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z',
          fill: color,
          opacity: 0.22,
          stroke: color,
          'stroke-width': 1.6,
          'stroke-opacity': 0.7,
        })
      );
    }
  }

  return root;
}
