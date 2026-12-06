import { s } from '../ui/dom.js';

/**
 * Isometric drawing primitives.
 *
 * Everything here works in 3D model space (x right, y back, z up) and projects
 * to the page with a 30 degree isometric projection. The point is depth: a
 * slab, a prism and a floating layer read as a scene instead of a flat diagram.
 */

export const ISO_KX = Math.cos(Math.PI / 6);
export const ISO_KY = Math.sin(Math.PI / 6);

export function projector({ scale = 1, ox = 0, oy = 0 } = {}) {
  return function project(x, y, z = 0) {
    return {
      X: ox + (x - y) * ISO_KX * scale,
      Y: oy + (x + y) * ISO_KY * scale - z * scale,
    };
  };
}

function toPath(points) {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(2)} ${p.Y.toFixed(2)}`).join(' ') + ' Z';
}

function poly(points, { fill = 'none', stroke = 'none', sw = 1.2, opacity = 1, dash, extra = {} } = {}) {
  const el = s('path', { d: toPath(points), opacity, 'stroke-width': sw, 'stroke-linejoin': 'round', ...extra });
  el.setAttribute('fill', fill);
  el.setAttribute('stroke', stroke);
  if (dash) el.setAttribute('stroke-dasharray', dash);
  return el;
}

/** The four top corners of a box footprint, in order. */
export function footprint(project, { x, y, z = 0, w, d }) {
  return [
    project(x, y, z),
    project(x + w, y, z),
    project(x + w, y + d, z),
    project(x, y + d, z),
  ];
}

/**
 * An extruded box: three visible faces with a fixed light direction
 * (light from the upper left, so the left face is the darkest).
 */
export function box(project, { x, y, z = 0, w = 1, d = 1, h = 1, color = 'var(--accent)', opacity = 1, stroke, sw = 1.1, group: groupProps = {} }) {
  const g = s('g', groupProps);
  const top = footprint(project, { x, y, z: z + h, w, d });
  const base = footprint(project, { x, y, z, w, d });

  // left face (x fixed, y varies)
  g.append(
    poly([top[3], top[2], base[2], base[3]], {
      fill: color,
      opacity: 0.42 * opacity,
      stroke: stroke || color,
      sw,
    })
  );
  // right face (y fixed, x varies)
  g.append(
    poly([top[1], top[2], base[2], base[1]], {
      fill: color,
      opacity: 0.68 * opacity,
      stroke: stroke || color,
      sw,
    })
  );
  // top face
  g.append(poly(top, { fill: color, opacity: 0.92 * opacity, stroke: stroke || color, sw: sw + 0.2 }));
  return g;
}

/** A thin slab: the "image" the model looks at. */
export function slab(project, { x, y, z = 0, w = 8, d = 8, h = 0.14, color = 'var(--line)', opacity = 1 }) {
  const g = s('g', {});
  const top = footprint(project, { x, y, z: z + h, w, d });
  const base = footprint(project, { x, y, z, w, d });
  g.append(poly([top[3], top[2], base[2], base[3]], { fill: color, opacity: 0.5 * opacity }));
  g.append(poly([top[1], top[2], base[2], base[1]], { fill: color, opacity: 0.8 * opacity }));
  g.append(poly(top, { fill: color, opacity: 0.22 * opacity, stroke: color, sw: 1 }));
  return g;
}

/** Grid lines across a footprint, on the top face. */
export function grid(project, { x, y, z = 0, w = 8, d = 8, cols = 8, rows = 8, color = 'var(--line)', opacity = 0.7, sw = 1 }) {
  const g = s('g', { opacity });
  for (let i = 1; i < cols; i += 1) {
    const px = x + (w / cols) * i;
    g.append(poly([project(px, y, z), project(px, y + d, z)], { stroke: color, sw }));
  }
  for (let j = 1; j < rows; j += 1) {
    const py = y + (d / rows) * j;
    g.append(poly([project(x, py, z), project(x + w, py, z)], { stroke: color, sw }));
  }
  return g;
}

/** One highlighted cell on the plane. */
export function cell(project, { x, y, z = 0, size = 1, color = 'var(--accent)', opacity = 0.18, stroke = 'none' }) {
  return poly(footprint(project, { x, y, z, w: size, d: size }), { fill: color, opacity, stroke, sw: 1 });
}

/** A floating label with a leader line back to a 3D anchor point. */
export function label(project, anchor, text, { dx = 70, dy = -54, color = 'var(--accent)', mono = true, size = 15, dot = true } = {}) {
  const g = s('g', {});
  const from = project(anchor[0], anchor[1], anchor[2]);
  const tx = from.X + dx;
  const ty = from.Y + dy;
  const width = text.length * size * 0.62 + (dot ? 30 : 20);
  const height = size + 16;
  const bx = dx >= 0 ? tx : tx - width;
  const by = ty - height / 2;

  g.append(
    s('path', {
      d: `M${from.X.toFixed(1)} ${from.Y.toFixed(1)} L${(bx + (dx >= 0 ? 0 : width)).toFixed(1)} ${ty.toFixed(1)}`,
      stroke: color,
      'stroke-width': 1.2,
      'stroke-dasharray': '3 4',
      fill: 'none',
      opacity: 0.75,
    })
  );
  g.append(s('circle', { cx: from.X, cy: from.Y, r: 3, fill: color }));

  const box = s('rect', {
    x: bx,
    y: by,
    width,
    height,
    rx: 8,
    fill: 'var(--surface)',
    stroke: color,
    'stroke-opacity': 0.45,
  });
  g.append(box);
  if (dot) g.append(s('circle', { cx: bx + 13, cy: ty, r: 3.4, fill: color }));
  const t = s('text', {
    x: bx + (dot ? 23 : 11),
    y: ty + size * 0.36,
    'font-size': size,
    'font-family': mono ? 'var(--font-mono)' : 'var(--font-sans)',
    'font-weight': 600,
    style: `fill:${color}`,
  });
  t.textContent = text;
  g.append(t);
  return g;
}

/** A soft glow behind the scene, so the art does not sit on flat black. */
export function glow(cx, cy, r, color = 'var(--accent)', opacity = 0.16) {
  return s('circle', { cx, cy, r, fill: color, opacity, filter: 'url(#iso-blur)' });
}

export function blurFilter(id = 'iso-blur', amount = 42) {
  const defs = s('defs', {});
  const filter = s('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' });
  filter.append(s('feGaussianBlur', { stdDeviation: amount }));
  defs.append(filter);
  return defs;
}

/** Diagonal hatching, used on one face to hint at "computed" surface. */
export function hatchDefs(id, color = 'var(--accent)', opacity = 0.5) {
  const defs = s('defs', {});
  const pattern = s('pattern', {
    id,
    width: 8,
    height: 8,
    patternUnits: 'userSpaceOnUse',
    patternTransform: 'rotate(35)',
  });
  pattern.append(s('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: color, 'stroke-width': 2, opacity }));
  defs.append(pattern);
  return defs;
}
