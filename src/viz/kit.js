import { s } from '../ui/dom.js';

export const C = {
  accent: 'var(--accent)',
  cyan: 'var(--cyan)',
  amber: 'var(--amber)',
  red: 'var(--red)',
  green: 'var(--green)',
  violet: 'var(--violet)',
  text: 'var(--text)',
  dim: 'var(--text-dim)',
  faint: 'var(--text-faint)',
  line: 'var(--line)',
  surface: 'var(--surface)',
  bg: 'var(--bg)',
};

export const W = 1000;
export const H = 620;

export function isPhone() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches;
}

export function root(extraClass = '', { w = W, h = H } = {}) {
  return s('svg', {
    viewBox: `0 0 ${w} ${h}`,
    preserveAspectRatio: 'xMidYMid meet',
    class: `viz-svg ${extraClass}`.trim(),
    role: 'img',
  });
}

export function rect(x, y, w, h, { fill = 'none', stroke = 'none', sw = 2, rx = 0, opacity = 1, dash } = {}) {
  const el = s('rect', { x, y, width: Math.max(0, w), height: Math.max(0, h), rx, opacity });
  el.setAttribute('fill', fill);
  el.setAttribute('stroke', stroke);
  el.setAttribute('stroke-width', sw);
  if (dash) el.setAttribute('stroke-dasharray', dash);
  return el;
}

export function text(x, y, str, { size = 20, fill = C.text, anchor = 'start', weight = 500, mono = false, opacity = 1, letter } = {}) {
  const el = s('text', {
    x,
    y,
    'font-size': size,
    'text-anchor': anchor,
    'font-weight': weight,
    opacity,
    'font-family': mono ? 'var(--font-mono)' : 'var(--font-sans)',
    style: `fill:${fill}`,
  });
  if (letter) el.setAttribute('letter-spacing', letter);
  el.textContent = str;
  return el;
}

export function line(x1, y1, x2, y2, { stroke = C.line, sw = 2, dash, opacity = 1 } = {}) {
  const el = s('line', { x1, y1, x2, y2, 'stroke-width': sw, opacity, 'stroke-linecap': 'round' });
  el.setAttribute('stroke', stroke);
  if (dash) el.setAttribute('stroke-dasharray', dash);
  return el;
}

export function circle(cx, cy, r, { fill = 'none', stroke = 'none', sw = 2, opacity = 1 } = {}) {
  const el = s('circle', { cx, cy, r, opacity });
  el.setAttribute('fill', fill);
  el.setAttribute('stroke', stroke);
  el.setAttribute('stroke-width', sw);
  return el;
}

export function path(d, { fill = 'none', stroke = 'none', sw = 2, opacity = 1, cap = 'round', join = 'round' } = {}) {
  const el = s('path', { d, opacity, 'stroke-linecap': cap, 'stroke-linejoin': join });
  el.setAttribute('fill', fill);
  el.setAttribute('stroke', stroke);
  el.setAttribute('stroke-width', sw);
  return el;
}

export function group(props = {}, ...children) {
  const g = s('g', props);
  for (const child of children.flat(Infinity)) if (child) g.append(child);
  return g;
}

/** Box + label, the visual language of the whole course. */
export function bbox(box, { color = C.accent, label = '', conf = null, sw = 3, dash, opacity = 1, labelSide = 'top' } = {}) {
  const [x, y, w, h] = box;
  const g = group({ opacity });
  g.append(rect(x, y, w, h, { stroke: color, sw, dash }));
  if (label) {
    const textStr = conf == null ? label : `${label} ${conf.toFixed(2)}`;
    const pad = 7;
    const size = 18;
    const width = textStr.length * size * 0.58 + pad * 2;
    const ly = labelSide === 'top' ? y - 26 : y + h + 4;
    g.append(rect(x, ly, width, 24, { fill: color, rx: 4, opacity: 0.92 }));
    g.append(text(x + pad, ly + 17.5, textStr, { size, fill: 'var(--bg)', weight: 600, mono: true }));
  }
  return g;
}

export function chip(x, y, label, { fill = C.surface, color = C.text, size = 17, pad = 10 } = {}) {
  const width = label.length * size * 0.58 + pad * 2;
  return group(
    {},
    rect(x, y, width, size + pad * 1.4, { fill, stroke: C.line, rx: 7 }),
    text(x + pad, y + size + pad * 0.2, label, { size, fill: color, mono: true })
  );
}

/** Grid overlay helper used by several lessons. */
export function gridLines(x, y, w, h, cols, rows, { stroke = C.line, opacity = 0.55, sw = 1.5 } = {}) {
  const g = group({ opacity });
  for (let i = 1; i < cols; i += 1) g.append(line(x + (w / cols) * i, y, x + (w / cols) * i, y + h, { stroke, sw }));
  for (let j = 1; j < rows; j += 1) g.append(line(x, y + (h / rows) * j, x + w, y + (h / rows) * j, { stroke, sw }));
  return g;
}

export function vizFrame(...children) {
  const canvas = document.createElement('div');
  canvas.className = 'viz-canvas';
  const opts = children.find((c) => c && typeof c === 'object' && 'w' in c) || {};
  const drawing = children.filter((c) => !(c && typeof c === 'object' && 'w' in c));
  const svg = root('', opts);
  if (opts.w && opts.h) canvas.style.aspectRatio = `${opts.w} / ${opts.h}`;
  for (const child of drawing.flat()) if (child) svg.append(child);
  canvas.append(svg);
  const wrap = document.createElement('div');
  wrap.className = 'viz';
  wrap.append(canvas);
  return { wrap, svg, canvas };
}

export function controlsBar(...children) {
  const bar = document.createElement('div');
  bar.className = 'viz-controls';
  for (const child of children.flat()) if (child) bar.append(child);
  return bar;
}

export function legend(items) {
  const el = document.createElement('div');
  el.className = 'legend';
  for (const [color, label] of items) {
    const span = document.createElement('span');
    const i = document.createElement('i');
    i.style.background = color;
    span.append(i, document.createTextNode(label));
    el.append(span);
  }
  return el;
}

/** Map a pointer event to viewBox coordinates, honouring letterboxing. */
export function clientToSvg(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const local = point.matrixTransform(ctm.inverse());
  return { x: local.x, y: local.y };
}

export function iou(a, b) {
  const [ax, ay, aw, ah] = a;
  const [bx, by, bw, bh] = b;
  const x1 = Math.max(ax, bx);
  const y1 = Math.max(ay, by);
  const x2 = Math.min(ax + aw, bx + bw);
  const y2 = Math.min(ay + ah, by + bh);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = aw * ah + bw * bh - inter;
  return union <= 0 ? 0 : inter / union;
}

export function intersection(a, b) {
  const [ax, ay, aw, ah] = a;
  const [bx, by, bw, bh] = b;
  const x1 = Math.max(ax, bx);
  const y1 = Math.max(ay, by);
  const x2 = Math.min(ax + aw, bx + bw);
  const y2 = Math.min(ay + ah, by + bh);
  return [x1, y1, Math.max(0, x2 - x1), Math.max(0, y2 - y1)];
}
