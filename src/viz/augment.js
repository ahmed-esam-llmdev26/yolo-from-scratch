import { vizFrame, controlsBar, text, rect, bbox, group, C, isPhone } from './kit.js';
import { streetScene, OBJECTS, IMAGE } from './scene.js';

/* 2x3 affine helpers: [a b c d e f] as in SVG matrix() */
const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const applyM = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
const Mstr = (m) => `matrix(${m.map((v) => v.toFixed(4)).join(' ')})`;
const T = (x, y) => [1, 0, 0, 1, x, y];
const Sc = (x, y = x) => [x, 0, 0, y, 0, 0];

const OPS = [
  ['flip', 'Flip', 'mirrors the image; boxes mirror with it'],
  ['crop', 'Crop', 'zooms in; boxes are clipped to the crop'],
  ['jitter', 'Colour jitter', 'pixels only; boxes do not move'],
  ['mosaic', 'Mosaic', 'four images tiled; labels merge'],
];

export default function augment() {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 268 } : { w: 1000, h: 470 });
  const state = { flip: false, crop: 1, jitter: false, mosaic: false };
  const caption = document.createElement('div');
  caption.className = 'readout';

  const cx0 = IMAGE.x + IMAGE.w / 2;
  const cy0 = IMAGE.y + IMAGE.h / 2;

  function transformFor(kind) {
    let m = [1, 0, 0, 1, 0, 0];
    if (kind === 'flip' || (kind === 'mosaic' && true)) m = mul(T(2 * IMAGE.x + IMAGE.w, 0), Sc(-1, 1));
    if (kind === 'crop') m = mul(T(cx0, cy0), mul(Sc(1.45), T(-cx0, -cy0)));
    return m;
  }

  /* One image + its labels, mapped into a panel rect through the same matrix,
     so the boxes can never drift from the pixels. */
  function panel(px, py, pw, ph, kind, { dim = 0 } = {}) {
    const k = pw / IMAGE.w;
    const base = mul(T(px, py), mul(Sc(k), T(-IMAGE.x, -IMAGE.y)));
    const m = mul(base, transformFor(kind));

    const g = group({ transform: Mstr(m) });
    const scene = streetScene({ dim, showFrame: false });
    if (kind === 'jitter') scene.style.filter = 'hue-rotate(35deg) saturate(1.55) brightness(1.12)';
    g.append(scene);

    const labels = [];
    for (const o of OBJECTS) {
      const x = IMAGE.x + o.box[0];
      const y = IMAGE.y + o.box[1];
      g.append(rect(x, y, o.box[2], o.box[3], { stroke: o.color, sw: 2.4 / k }));
      const a = applyM(m, [x, y]);
      labels.push({ x: a[0] + 4, y: a[1] - 7, str: o.label, color: o.color });
    }
    return { g, labels, rect: [px, py, pw, ph] };
  }

  function drawPanel(p, id, { labels = true } = {}) {
    svg.append(clipPath(id, p.rect[0], p.rect[1], p.rect[2], p.rect[3]));
    svg.append(group({ 'clip-path': `url(#${id})` }, p.g));
    if (!labels) return;
    for (const L of p.labels) {
      if (L.x < p.rect[0] + 4 || L.x > p.rect[0] + p.rect[2] - 40) continue;
      if (L.y < p.rect[1] + 12 || L.y > p.rect[1] + p.rect[3] - 4) continue;
      svg.append(text(L.x, L.y, L.str, { size: 12, mono: true, fill: L.color }));
    }
  }

  function render() {
    svg.innerHTML = '';
    const wide = !phone;

    if (state.mosaic) {
      // four tiles, each a different augmentation: that is what mosaic means
      const px = phone ? 12 : 12;
      const py = phone ? 26 : 44;
      const pw = phone ? 336 : 560;
      const ph = pw * (IMAGE.h / IMAGE.w);
      const gap = phone ? 4 : 6;
      const tw = (pw - gap) / 2;
      const th = (ph - gap) / 2;
      const kinds = ['plain', 'flip', 'crop', 'jitter'];
      kinds.forEach((kind, i) => {
        const tx = px + (i % 2) * (tw + gap);
        const ty = py + Math.floor(i / 2) * (th + gap);
        svg.append(rect(tx, ty, tw, th, { fill: 'var(--surface-2)', rx: 3 }));
        drawPanel(panel(tx, ty, tw, th, kind), `aug-clip-${i}`, { labels: i < 2 });
      });
      svg.append(rect(px, py, pw, ph, { stroke: C.line, sw: 1.5, rx: 6 }));
      if (!phone) {
        svg.append(text(px, py - 14, 'MOSAIC: FOUR TRAINING IMAGES TILED INTO ONE', { size: 16, fill: C.faint, letter: '0.1em' }));
      }
    } else {
      const px = phone ? 12 : 12;
      const py = phone ? 26 : 44;
      const pw = phone ? 336 : 560;
      const ph = pw * (IMAGE.h / IMAGE.w);
      const kind = state.flip ? 'flip' : state.crop > 1 ? 'crop' : state.jitter ? 'jitter' : 'plain';
      drawPanel(panel(px, py, pw, ph, kind), 'aug-clip-main');
      svg.append(rect(px, py, pw, ph, { stroke: C.line, sw: 1.5, rx: 6 }));
      if (!phone) svg.append(text(px, py - 14, 'THE TRAINING IMAGE AND ITS LABELS', { size: 16, fill: C.faint, letter: '0.1em' }));
    }

    if (phone) {
      const parts = activeParts();
      svg.append(text(12, 254, parts.length ? parts.join(' + ') : 'original', { size: 11.5, mono: true, fill: C.accent }));
    } else {
      // right column: the four operations and what each does to the label
      svg.append(text(608, 44, 'WHAT EACH ONE DOES', { size: 16, fill: C.faint, letter: '0.1em' }));
      OPS.forEach(([key, label, note], i) => {
        const y = 84 + i * 74;
        const on = key === 'crop' ? state.crop > 1 : state[key];
        svg.append(rect(608, y, 356, 58, { fill: on ? 'var(--surface-2)' : 'none', stroke: on ? C.accent : C.line, sw: 1.5, rx: 8, opacity: on ? 1 : 0.8 }));
        svg.append(text(624, y + 26, label, { size: 17, weight: 600, fill: on ? C.text : C.dim }));
        svg.append(text(624, y + 46, note, { size: 14, fill: on ? C.dim : C.faint }));
        svg.append(text(948, y + 26, on ? 'on' : 'off', { size: 14, mono: true, anchor: 'end', fill: on ? C.accent : C.faint }));
      });
      svg.append(text(608, 400, 'a label that does not follow the pixels is a wrong label', { size: 14, fill: C.faint }));
    }

    caption.innerHTML = `<b>${activeParts().join(' + ') || 'original'}</b> &nbsp;the label is transformed with the pixels`;
  }

  function activeParts() {
    const parts = [];
    if (state.flip) parts.push('horizontal flip');
    if (state.crop > 1) parts.push('random crop');
    if (state.jitter) parts.push('colour jitter');
    if (state.mosaic) parts.push('mosaic of four');
    return parts;
  }

  function clipPath(id, x, y, w, h) {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const cp = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
    cp.setAttribute('id', id);
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', x);
    r.setAttribute('y', y);
    r.setAttribute('width', w);
    r.setAttribute('height', h);
    cp.append(r);
    defs.append(cp);
    return defs;
  }

  const buttons = [];
  function button(label, isOn, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-btn';
    btn.style.height = '30px';
    btn.style.fontSize = '12px';
    btn.textContent = label;
    if (isOn) {
      btn.style.background = 'var(--accent)';
      btn.style.color = 'var(--bg)';
      btn.style.borderColor = 'var(--accent)';
    }
    btn.addEventListener('click', onClick);
    buttons.push([btn, isOn]);
    return btn;
  }

  function draw() {
    for (const [btn, on] of buttons) {
      btn.style.background = on() ? 'var(--accent)' : '';
      btn.style.color = on() ? 'var(--bg)' : '';
      btn.style.borderColor = on() ? 'var(--accent)' : '';
    }
    render();
  }

  wrap.append(
    caption,
    controlsBar(
      button('Flip', () => state.flip, () => { state.flip = !state.flip; draw(); }),
      button('Crop', () => state.crop > 1, () => { state.crop = state.crop > 1 ? 1 : 1.45; draw(); }),
      button('Colour jitter', () => state.jitter, () => { state.jitter = !state.jitter; draw(); }),
      button('Mosaic', () => state.mosaic, () => { state.mosaic = !state.mosaic; draw(); })
    )
  );
  draw();
  return { el: wrap };
}
