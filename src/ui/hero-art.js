import { s } from './dom.js';
import { projector, box, slab, grid, cell, label, glow, blurFilter, footprint, hatchDefs } from '../viz/iso.js';

const W = 900;
const H = 620;

/**
 * The home page illustration: an image as an isometric slab, cut into a grid,
 * with three detections rising out of the cells that own them and the output
 * tensor floating above as a thin plane.
 */
export function heroArt() {
  const project = projector({ scale: 50, ox: 450, oy: 128 });

  const svg = s('svg', {
    viewBox: `0 0 ${W} ${H}`,
    class: 'hero-art',
    role: 'img',
    'aria-label': 'An image split into a grid, with three detected objects rising out of their cells as labelled blocks',
  });

  svg.append(blurFilter());
  svg.append(hatchDefs('iso-hatch', 'var(--accent)', 0.55));

  // ambient light behind the slab
  svg.append(glow(450, 300, 210, 'var(--accent)', 0.11));
  svg.append(glow(640, 430, 150, 'var(--cyan)', 0.06));

  const plane = { x: 0, y: 0, w: 8, d: 8 };

  // output tensor floating above the image
  const tensor = footprint(project, { ...plane, z: 3.5 });
  const tensorPath = tensor.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`).join(' ') + ' Z';
  const tensorGroup = s('g', { class: 'iso-layer' });
  tensorGroup.append(
    s('path', {
      d: tensorPath,
      fill: 'url(#iso-hatch)',
      'fill-opacity': 0.1,
      stroke: 'var(--accent)',
      'stroke-opacity': 0.35,
      'stroke-width': 1.1,
      'stroke-dasharray': '5 6',
    })
  );
  // four corner ticks make the plane read as a plane, not a shape
  for (const p of tensor) {
    tensorGroup.append(s('circle', { cx: p.X, cy: p.Y, r: 2.4, fill: 'var(--accent)', opacity: 0.55 }));
  }
  svg.append(tensorGroup);

  // the image itself
  svg.append(slab(project, { ...plane, h: 0.16, color: 'var(--line)' }));
  svg.append(grid(project, { ...plane, cols: 8, rows: 8, color: 'var(--line)', opacity: 0.55, sw: 1 }));
  svg.append(grid(project, { ...plane, cols: 2, rows: 2, color: 'var(--accent)', opacity: 0.16, sw: 1.4 }));

  const detections = [
    { x: 1.5, y: 1.4, w: 2.4, d: 1.4, h: 1.15, color: 'var(--accent)', text: 'car 0.91', dx: 96, dy: -58 },
    { x: 4.9, y: 2.4, w: 1.1, d: 1.1, h: 1.75, color: 'var(--amber)', text: 'person 0.86', dx: 104, dy: -34 },
    { x: 2.2, y: 5.1, w: 1.4, d: 1, h: 0.72, color: 'var(--cyan)', text: 'dog 0.74', dx: -150, dy: -14 },
  ];

  // cells under the detections, so the link between cell and box is visible
  for (const det of detections) {
    svg.append(cell(project, { x: det.x, y: det.y, size: det.w, color: det.color, opacity: 0.14 }));
  }

  detections.forEach((det, index) => {
    const g = s('g', { class: 'iso-block', style: `--rise-delay:${0.12 + index * 0.14}s` });
    // dashed drop line to the plane
    const top = project(det.x + det.w / 2, det.y + det.d / 2, det.h);
    const bottom = project(det.x + det.w / 2, det.y + det.d / 2, 0);
    g.append(
      s('path', {
        d: `M${bottom.X.toFixed(1)} ${bottom.Y.toFixed(1)} L${top.X.toFixed(1)} ${top.Y.toFixed(1)}`,
        stroke: det.color,
        'stroke-width': 1,
        'stroke-dasharray': '2 5',
        opacity: 0.5,
        fill: 'none',
      })
    );
    g.append(box(project, { ...det, opacity: 1 }));
    svg.append(g);
    svg.append(label(project, [det.x + det.w, det.y, det.h + 0.05], det.text, { dx: det.dx, dy: det.dy, color: det.color }));
  });

  // axis hint: the plane is an image, not a floor
  const corner = project(0, 8, 0);
  const t = s('text', {
    x: corner.X - 8,
    y: corner.Y + 30,
    'font-size': 13,
    'font-family': 'var(--font-mono)',
    'letter-spacing': '0.08em',
    style: 'fill:var(--text-faint)',
  });
  t.textContent = '640 × 640 × 3';
  svg.append(t);

  const out = s('text', {
    x: tensor[0].X + 14,
    y: tensor[0].Y + 4,
    'font-size': 13,
    'font-family': 'var(--font-mono)',
    'letter-spacing': '0.08em',
    style: 'fill:var(--accent)',
  });
  out.textContent = '8 × 8 × (5 + C)';
  svg.append(out);

  return svg;
}
