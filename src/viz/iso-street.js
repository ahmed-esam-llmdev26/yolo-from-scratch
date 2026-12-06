import { s } from '../ui/dom.js';
import { projector, box, slab, grid, label, glow, blurFilter, hatchDefs, footprint } from './iso.js';
import { streetScene, OBJECTS, IMAGE } from './scene.js';
import { rect } from './kit.js';

/**
 * The street scene as an isometric plate.
 *
 * The hero treats an image as a slab that a model looks down on, so the labs
 * use the same picture: the flat street image is mapped onto the top face of
 * an isometric slab with an SVG matrix, and detections rise out of the cells
 * that own them. Same language as the home page, same drawing as before.
 */

export const ISO_W = 1000;
export const ISO_H = 620;

const SCALE = 60;
const OX = 500;
const OY = 120;
const PLANE = { x: 0, y: 0, w: 8, d: 8, z: 0.2 };

export function isoScene({ mode = 'classify', dim = 0 } = {}) {
  const project = projector({ scale: SCALE, ox: OX, oy: OY });
  const root = s('g', { opacity: dim ? 1 - dim * 0.4 : 1 });
  root.append(hatchDefs('iso-street-hatch', 'var(--accent)', 0.5));

  // ambient light: a radial wash, not a blurred disc (a blurred disc clips at
  // the filter region and leaves a visible ring)
  const rd = s('defs', {});
  const grad = s('radialGradient', { id: 'iso-street-glow' });
  grad.append(s('stop', { offset: '0', 'stop-color': 'var(--accent)', 'stop-opacity': 0.14 }));
  grad.append(s('stop', { offset: '0.55', 'stop-color': 'var(--accent)', 'stop-opacity': 0.05 }));
  grad.append(s('stop', { offset: '1', 'stop-color': 'var(--accent)', 'stop-opacity': 0 }));
  rd.append(grad);
  root.append(rd);
  root.append(s('circle', { cx: OX, cy: OY + 200, r: 330, fill: 'url(#iso-street-glow)' }));

  // base plate, one step below the image
  root.append(slab(project, { x: PLANE.x - 0.35, y: PLANE.y - 0.35, z: 0, w: PLANE.w + 0.7, d: PLANE.d + 0.7, h: 0.2, color: 'var(--line)' }));
  root.append(grid(project, { x: PLANE.x - 0.35, y: PLANE.y - 0.35, z: 0.198, w: PLANE.w + 0.7, d: PLANE.d + 0.7, cols: 10, rows: 10, color: 'var(--line)', opacity: 0.45 }));

  // an opaque backing so the plate grid never shows through the picture
  const backing = footprint(project, { x: PLANE.x, y: PLANE.y, z: PLANE.z - 0.004, w: PLANE.w, d: PLANE.d });
  root.append(
    s('path', {
      d: backing.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z',
      fill: '#0d1117',
    })
  );

  // the image, laid on the top face of the slab
  const p0 = project(PLANE.x, PLANE.y, PLANE.z);
  const p1 = project(PLANE.x + PLANE.w, PLANE.y, PLANE.z);
  const p3 = project(PLANE.x, PLANE.y + PLANE.d, PLANE.z);
  const a = (p1.X - p0.X) / IMAGE.w;
  const b = (p1.Y - p0.Y) / IMAGE.w;
  const c = (p3.X - p0.X) / IMAGE.h;
  const d = (p3.Y - p0.Y) / IMAGE.h;
  const e = p0.X - a * IMAGE.x - c * IMAGE.y;
  const f = p0.Y - b * IMAGE.x - d * IMAGE.y;

  const picture = s('g', { transform: `matrix(${a.toFixed(4)} ${b.toFixed(4)} ${c.toFixed(4)} ${d.toFixed(4)} ${e.toFixed(2)} ${f.toFixed(2)})` });
  picture.append(streetScene());
  root.append(picture);

  // a hairline around the image so it reads as a plate, not a floating picture
  const rim = footprint(project, { x: PLANE.x, y: PLANE.y, z: PLANE.z + 0.001, w: PLANE.w, d: PLANE.d });
  root.append(
    s('path', {
      d: rim.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z',
      fill: 'none',
      stroke: 'var(--text)',
      'stroke-opacity': 0.18,
      'stroke-width': 1.2,
    })
  );

  // image pixels -> plane units
  const toPlane = (bx, by, bw, bh) => ({
    x: PLANE.x + (bx / IMAGE.w) * PLANE.w,
    y: PLANE.y + (by / IMAGE.h) * PLANE.d,
    w: (bw / IMAGE.w) * PLANE.w,
    d: (bh / IMAGE.h) * PLANE.d,
  });

  if (mode === 'detect') {
    OBJECTS.forEach((obj, i) => {
      const [bx, by, bw, bh] = obj.box;
      // the box itself stays in image space, so it lies on the picture
      picture.append(rect(bx, by, bw, bh, { stroke: obj.color, sw: 7 }));
      const corner = toPlane(bx, by, bw, bh);
      const base = project(corner.x, corner.y, PLANE.z);
      const top = project(corner.x, corner.y, PLANE.z + 0.62);
      // a post at the corner ties the flat box to the raised label
      root.append(
        s('path', {
          d: `M${base.X.toFixed(1)} ${base.Y.toFixed(1)} L${top.X.toFixed(1)} ${top.Y.toFixed(1)}`,
          stroke: obj.color,
          'stroke-width': 1.6,
          opacity: 0.8,
          fill: 'none',
        })
      );
      root.append(s('circle', { cx: base.X, cy: base.Y, r: 3.4, fill: obj.color }));
      root.append(
        label(project, [corner.x, corner.y, PLANE.z + 0.62], `${obj.label} 0.9${i + 1}`, {
          dx: i === 0 ? -138 : 66,
          dy: -34,
          color: obj.color,
        })
      );
    });
  }

  if (mode === 'segment') {
    for (const obj of OBJECTS) {
      const [bx, by, bw, bh] = obj.box;
      const cellBox = toPlane(bx, by, bw, bh);
      root.append(
        s('path', {
          d: footprint(project, { ...cellBox, z: PLANE.z + 0.002 })
            .map((p, k) => `${k === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`)
            .join(' ') + ' Z',
          fill: obj.color,
          'fill-opacity': 0.34,
          stroke: obj.color,
          'stroke-opacity': 0.8,
          'stroke-width': 1.4,
        })
      );
    }
  }

  if (mode === 'classify') {
    // the answer is one row of scores, floating above the plate
    const tensorZ = PLANE.z + 2.1;
    const plane = footprint(project, { x: PLANE.x + 1.2, y: PLANE.y + 1.2, z: tensorZ, w: 5.6, d: 1.2 });
    root.append(
      s('path', {
        d: plane.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z',
        fill: 'url(#iso-street-hatch)',
        'fill-opacity': 0.1,
        stroke: 'var(--accent)',
        'stroke-opacity': 0.4,
        'stroke-width': 1.1,
        'stroke-dasharray': '5 6',
      })
    );
    for (const p of plane) root.append(s('circle', { cx: p.X, cy: p.Y, r: 2.4, fill: 'var(--accent)', opacity: 0.55 }));
    const leader = project(PLANE.x + 4, PLANE.y + 4, tensorZ);
    root.append(
      s('path', {
        d: `M${leader.X.toFixed(1)} ${leader.Y.toFixed(1)} L${(leader.X + 40).toFixed(1)} ${(leader.Y - 46).toFixed(1)}`,
        stroke: 'var(--accent)',
        'stroke-width': 1,
        'stroke-dasharray': '3 4',
        opacity: 0.6,
        fill: 'none',
      })
    );
    root.append(
      label(project, [PLANE.x + 4, PLANE.y + 4, tensorZ], 'class scores  0.98', { dx: 58, dy: -62, color: 'var(--accent)' })
    );
  }

  return root;
}
