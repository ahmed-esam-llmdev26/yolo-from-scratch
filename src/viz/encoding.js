import { vizFrame, controlsBar, group, text, rect, line, gridLines, bbox, C, isPhone } from './kit.js';
import { streetScene, IMAGE } from './scene.js';
import { slider, readout, s } from '../ui/dom.js';

const S = 7;
let uid = 0;

export default function encoding(props = {}) {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 226 } : { w: 1000, h: 520 });
  const state = { cx: 0.255, cy: 0.779, w: 0.359, h: 0.264, conf: 0.86 };
  Object.assign(state, props.box || {});

  const info = readout([['cell', '—'], ['tx, ty', '—'], ['tw, th', '—']]);

  const cw = IMAGE.w / S;
  const ch = IMAGE.h / S;

  function geometry() {
    const col = Math.min(S - 1, Math.max(0, Math.floor(state.cx * S)));
    const row = Math.min(S - 1, Math.max(0, Math.floor(state.cy * S)));
    return {
      col,
      row,
      tx: state.cx * S - col,
      ty: state.cy * S - row,
      box: [
        IMAGE.x + (state.cx - state.w / 2) * IMAGE.w,
        IMAGE.y + (state.cy - state.h / 2) * IMAGE.h,
        state.w * IMAGE.w,
        state.h * IMAGE.h,
      ],
    };
  }

  /* The scene, the grid and the box, drawn once at whatever scale the layout
     asks for. The same group is reused for the zoom, clipped to one cell. */
  function sceneGroup(g, { showGrid = true, dim = 0.55, label = true } = {}) {
    const cellX = IMAGE.x + g.col * cw;
    const cellY = IMAGE.y + g.row * ch;
    return group(
      {},
      streetScene({ dim }),
      rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { fill: 'var(--bg)', opacity: dim ? 0.28 : 0 }),
      showGrid ? gridLines(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, S, S, { stroke: C.text, opacity: 0.3, sw: 1.6 }) : null,
      rect(cellX, cellY, cw, ch, { fill: C.text, opacity: 0.1 }),
      rect(cellX, cellY, cw, ch, { stroke: C.text, sw: 2.5, dash: '7 5' }),
      bbox(g.box, { color: C.accent, label: label ? 'car' : '', conf: state.conf }),
      rect(g.box[0] + g.box[2] / 2 - 5, g.box[1] + g.box[3] / 2 - 5, 10, 10, { fill: C.accent, rx: 2 })
    );
  }

  /* The zoom shows the cell plus half a cell of context on every side, so the
     object that owns the cell stays visible while the cell itself is outlined. */
  function zoomView(g, width) {
    const span = Math.min(IMAGE.w, Math.max(cw * 2.1, g.box[2] * 1.32));
    const viewH = Math.min(IMAGE.h, span * (IMAGE.h / IMAGE.w));
    let originX = g.box[0] + g.box[2] / 2 - span / 2;
    let originY = g.box[1] + g.box[3] / 2 - viewH / 2;
    originX = Math.max(IMAGE.x - 6, Math.min(IMAGE.x + IMAGE.w - span + 6, originX));
    originY = Math.max(IMAGE.y - 6, Math.min(IMAGE.y + IMAGE.h - viewH + 6, originY));
    const k = width / span;
    return { width, height: viewH * k, k, originX, originY, span, viewH };
  }

  function clipRect(id, x, y, w, h) {
    const defs = s('defs', {});
    const cp = s('clipPath', { id });
    cp.append(s('rect', { x, y, width: w, height: h }));
    defs.append(cp);
    svg.append(defs);
    return `url(#${id})`;
  }

  function markLabel(x, y, str, { size = 15, anchor = 'start' } = {}) {
    const w = str.length * size * 0.6 + 14;
    const bx = anchor === 'end' ? x - w : x;
    svg.append(rect(bx, y - size - 4, w, size + 12, { fill: 'var(--bg)', stroke: C.line, rx: 5, opacity: 0.94 }));
    svg.append(text(anchor === 'end' ? bx + 7 : x + 7, y + 2, str, { size, mono: true, fill: C.text }));
    return w;
  }

  function vectorChips(x, y, g) {
    const items = [
      ['tx', g.tx.toFixed(2)],
      ['ty', g.ty.toFixed(2)],
      ['tw', state.w.toFixed(2)],
      ['th', state.h.toFixed(2)],
      ['conf', state.conf.toFixed(2)],
    ];
    const w = 96;
    const gap = 10;
    items.forEach(([k, v], i) => {
      const cx = x + i * (w + gap);
      svg.append(rect(cx, y, w, 58, { fill: 'var(--surface-2)', stroke: C.line, rx: 8 }));
      svg.append(text(cx + 12, y + 22, k, { size: 14, fill: C.faint, mono: true }));
      svg.append(text(cx + 12, y + 46, v, { size: 22, mono: true, weight: 600, fill: C.text }));
    });
  }

  function render() {
    const g = geometry();
    svg.innerHTML = '';

    if (phone) {
      // phone: one zoomed cell, the offset arrows, and the numbers beside it
      const zx = 10;
      const zy = 24;
      const z = zoomView(g, 226);
      svg.append(text(zx, 15, `CELL (${g.row}, ${g.col}), ZOOMED`, { size: 10, fill: C.faint, letter: '0.1em' }));
      svg.append(rect(zx, zy, z.width, z.height, { fill: 'var(--bg)', stroke: C.line }));
      const phoneClip = clipRect(`enc-p-${(uid += 1)}`, zx, zy, z.width, z.height);
      svg.append(
        group(
          { 'clip-path': phoneClip },
          group({ transform: `translate(${zx},${zy}) scale(${z.k}) translate(${-z.originX},${-z.originY})` }, sceneGroup(g, { showGrid: false, dim: 0, label: false }))
        )
      );
      const cellLeft = zx + (IMAGE.x + g.col * cw - z.originX) * z.k;
      const cellTop = zy + (IMAGE.y + g.row * ch - z.originY) * z.k;
      const cellWz = cw * z.k;
      const cellHz = ch * z.k;
      svg.append(rect(cellLeft, cellTop, cellWz, cellHz, { stroke: C.text, sw: 1.8, dash: '6 4' }));
      const px = cellLeft + g.tx * cellWz;
      const py = cellTop + g.ty * cellHz;
      svg.append(line(cellLeft, py, px, py, { stroke: C.text, sw: 2, dash: '4 5' }));
      svg.append(line(px, cellTop + cellHz, px, py, { stroke: C.text, sw: 2, dash: '4 5' }));
      svg.append(rect(px - 4, py - 4, 8, 8, { fill: C.text, rx: 2 }));
      const txW = markLabel(Math.min(px + 8, zx + z.width - 62), Math.max(z.y0 || zy + 18, py - 8), `tx ${g.tx.toFixed(2)}`, { size: 11 });
      void txW;
      markLabel(cellLeft + cellWz / 2, cellTop + cellHz - 8, `ty ${g.ty.toFixed(2)}`, { size: 11, anchor: 'end' });

      const nx = zx + z.width + 16;
      svg.append(text(nx, 34, 'tx, ty', { size: 10, fill: C.faint, letter: '0.1em' }));
      svg.append(text(nx, 56, `${g.tx.toFixed(2)}, ${g.ty.toFixed(2)}`, { size: 15, mono: true, weight: 600, fill: C.text }));
      svg.append(text(nx, 92, 'tw, th', { size: 10, fill: C.faint, letter: '0.1em' }));
      svg.append(text(nx, 114, `${state.w.toFixed(2)}, ${state.h.toFixed(2)}`, { size: 15, mono: true, weight: 600, fill: C.text }));
      svg.append(text(nx, 150, 'conf', { size: 10, fill: C.faint, letter: '0.1em' }));
      svg.append(text(nx, 172, state.conf.toFixed(2), { size: 15, mono: true, weight: 600, fill: C.text }));
      svg.append(text(zx, 208, 'the cell owns the object; the offsets say where inside it', { size: 10.5, fill: C.faint }));
      updateInfo(g);
      return;
    }

    // ---------- left: the image, its grid, the responsible cell ----------
    const s = 0.6;
    svg.append(text(14, 34, 'THE IMAGE, CUT INTO A 7 x 7 GRID', { size: 16, fill: C.faint, letter: '0.1em' }));
    svg.append(group({ transform: `translate(10,56) scale(${s})` }, sceneGroup(g)));

    // ---------- right: that cell, zoomed ----------
    const zx = 610;
    const zy = 56;
    const z = zoomView(g, 380);
    svg.append(text(zx, 34, `CELL (${g.row}, ${g.col}), ZOOMED`, { size: 16, fill: C.faint, letter: '0.1em' }));
    svg.append(rect(zx, zy, z.width, z.height, { fill: 'var(--bg)', stroke: C.line, rx: 2 }));
    const zoomClip = clipRect(`enc-d-${(uid += 1)}`, zx, zy, z.width, z.height);
    svg.append(
      group(
        { 'clip-path': zoomClip },
        group({ transform: `translate(${zx},${zy}) scale(${z.k}) translate(${-z.originX},${-z.originY})` }, sceneGroup(g, { showGrid: false, dim: 0, label: false }))
      )
    );
    const cellLeft = zx + (IMAGE.x + g.col * cw - z.originX) * z.k;
    const cellTop = zy + (IMAGE.y + g.row * ch - z.originY) * z.k;
    const cellWz = cw * z.k;
    const cellHz = ch * z.k;
    svg.append(rect(cellLeft, cellTop, cellWz, cellHz, { stroke: C.text, sw: 2, dash: '7 5' }));
    const px = cellLeft + g.tx * cellWz;
    const py = cellTop + g.ty * cellHz;
    svg.append(line(cellLeft, py, px, py, { stroke: C.text, sw: 2, dash: '5 6' }));
    svg.append(line(px, cellTop + cellHz, px, py, { stroke: C.text, sw: 2, dash: '5 6' }));
    svg.append(rect(px - 5, py - 5, 10, 10, { fill: C.text, rx: 2 }));
    markLabel(px + 12, py - 10, `tx = ${g.tx.toFixed(2)}`);
    markLabel(cellLeft + cellWz - 6, cellTop + cellHz - 10, `ty = ${g.ty.toFixed(2)}`, { anchor: 'end' });

    svg.append(text(zx, zy + z.height + 34, 'where the box centre sits inside its own cell', { size: 16, fill: C.faint }));
    svg.append(text(zx, zy + z.height + 64, 'tx and ty always sit between 0 and 1:', { size: 16, fill: C.dim }));
    svg.append(text(zx, zy + z.height + 90, 'a fraction of one cell, never of the image', { size: 16, fill: C.dim }));

    // ---------- below: the encoded vector ----------
    svg.append(text(14, 424, 'WHAT THE CELL PREDICTS FOR THIS OBJECT', { size: 16, fill: C.faint, letter: '0.1em' }));
    vectorChips(14, 438, g);

    updateInfo(g);
  }

  function updateInfo(g) {
    info.innerHTML = '';
    for (const [label, value] of [
      ['cell', `(${g.row}, ${g.col})`],
      ['tx, ty', `${g.tx.toFixed(2)}, ${g.ty.toFixed(2)}`],
      ['tw, th', `${state.w.toFixed(2)}, ${state.h.toFixed(2)}`],
      ['conf', state.conf.toFixed(2)],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
  }

  const controls = controlsBar(
    slider({ label: 'cx', min: 0.05, max: 0.95, step: 0.01, value: state.cx, onInput: (v) => { state.cx = v; render(); } }),
    slider({ label: 'cy', min: 0.05, max: 0.95, step: 0.01, value: state.cy, onInput: (v) => { state.cy = v; render(); } }),
    slider({ label: 'w', min: 0.05, max: 0.8, step: 0.01, value: state.w, onInput: (v) => { state.w = v; render(); } }),
    slider({ label: 'h', min: 0.05, max: 0.8, step: 0.01, value: state.h, onInput: (v) => { state.h = v; render(); } }),
    slider({ label: 'conf', min: 0, max: 1, step: 0.01, value: state.conf, onInput: (v) => { state.conf = v; render(); } })
  );

  render();
  wrap.append(info, controls);
  return { el: wrap };
}
