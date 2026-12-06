import { vizFrame, controlsBar, text, rect, bbox, group, line, C, iou, isPhone } from './kit.js';
import { streetScene, IMAGE } from './scene.js';
import { readout } from '../ui/dom.js';

export default function loss() {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 372 } : { w: 1000, h: 470 });
  const state = { dx: 46, dy: -30, dw: 70, dh: -34, obj: 0.62, cls: 0.71, history: [] };
  const GT = [110, 392, 330, 148];

  const info = readout([['total', '—'], ['box', '—'], ['obj', '—'], ['cls', '—']]);

  function prediction() {
    return [GT[0] + state.dx, GT[1] + state.dy, Math.max(40, GT[2] + state.dw), Math.max(40, GT[3] + state.dh)];
  }

  function losses() {
    const overlap = iou(GT, prediction());
    const boxLoss = 1 - overlap;
    const objLoss = (1 - state.obj) ** 2;
    const clsLoss = (1 - state.cls) ** 2;
    return { overlap, boxLoss, objLoss, clsLoss, total: 5 * boxLoss + objLoss + clsLoss };
  }

  function train() {
    state.dx *= 0.62;
    state.dy *= 0.62;
    state.dw *= 0.6;
    state.dh *= 0.6;
    state.obj = Math.min(0.99, state.obj + (1 - state.obj) * 0.42);
    state.cls = Math.min(0.99, state.cls + (1 - state.cls) * 0.36);
    state.history.push(losses().total);
    render();
  }

  function bar(x, y, w, value, max, color, { h = 14 } = {}) {
    svg.append(rect(x, y, w, h, { fill: 'var(--surface-2)', rx: h / 2 }));
    svg.append(rect(x, y, Math.max(3, Math.min(w, (value / max) * w)), h, { fill: color, rx: h / 2 }));
  }

  function render() {
    const { overlap, boxLoss, objLoss, clsLoss, total } = losses();
    svg.innerHTML = '';

    // ---------- the picture: what was said vs what was true ----------
    const pw = phone ? 336 : 470;
    const px = 12;
    const py = phone ? 24 : 44;
    const k = pw / IMAGE.w;
    const ph = IMAGE.h * k;
    svg.append(rect(px, py, pw, ph, { fill: 'var(--bg)', stroke: C.line, sw: 1.5, rx: 6 }));
    const scene = streetScene({ dim: 0.55 });
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `<clipPath id="loss-clip"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="6"/></clipPath>`;
    svg.append(defs);
    svg.append(
      group(
        { 'clip-path': 'url(#loss-clip)' },
        group({ transform: `translate(${px},${py}) scale(${k}) translate(${-IMAGE.x},${-IMAGE.y})` }, scene)
      )
    );

    const gtx = px + GT[0] * k;
    const gty = py + GT[1] * k;
    const pr = prediction();
    const pxs = px + pr[0] * k;
    const pys = py + pr[1] * k;
    svg.append(rect(gtx, gty, GT[2] * k, GT[3] * k, { stroke: C.text, sw: 2.4, dash: '8 6' }));
    svg.append(rect(pxs, pys, pr[2] * k, pr[3] * k, { stroke: C.accent, sw: 2.4 }));
    if (!phone) {
      svg.append(text(px, py - 14, 'WHAT IT SAID  vs  WHAT WAS TRUE', { size: 16, fill: C.faint, letter: '0.1em' }));
      svg.append(text(px + 8, py + 20, `IoU ${overlap.toFixed(2)}`, { size: 15, mono: true, fill: C.text }));
      svg.append(text(px + pw - 6, py + ph - 12, 'prediction', { size: 14, anchor: 'end', fill: C.accent }));
      svg.append(text(px + pw - 6, py + ph - 32, 'ground truth', { size: 14, anchor: 'end', fill: C.text }));
    }

    if (phone) {
      // ---------- compact loss rows ----------
      const rows = [
        ['box', 5 * boxLoss, C.cyan],
        ['objectness', objLoss, C.accent],
        ['class', clsLoss, C.amber],
      ];
      svg.append(text(12, 262, 'LOSS AFTER THIS STEP', { size: 10, fill: C.faint, letter: '0.1em' }));
      rows.forEach(([label, value, color], i) => {
        const y = 282 + i * 26;
        svg.append(text(12, y + 11, label, { size: 11, fill: C.dim }));
        bar(104, y, 150, value, 5, color, { h: 12 });
        svg.append(text(348, y + 11, value.toFixed(2), { size: 11, mono: true, anchor: 'end', fill: C.text }));
      });
      svg.append(line(12, 362, 348, 362, { stroke: C.line, sw: 1 }));
      svg.append(text(12, 348, 'total', { size: 12, fill: C.dim }));
      svg.append(text(348, 348, total.toFixed(2), { size: 18, mono: true, anchor: 'end', weight: 650, fill: C.text }));
    } else {
      // ---------- the three terms ----------
      const bx = 520;
      const bw = 340;
      svg.append(text(bx, 44, 'LOSS AFTER THIS STEP', { size: 16, fill: C.faint, letter: '0.1em' }));
      const rows = [
        ['box', 5 * boxLoss, C.cyan, '5 x (1 - IoU)'],
        ['objectness', objLoss, C.accent, '(1 - conf)^2'],
        ['class', clsLoss, C.amber, '(1 - p class)^2'],
      ];
      rows.forEach(([label, value, color, note], i) => {
        const y = 84 + i * 76;
        svg.append(text(bx, y, label, { size: 17, fill: C.text }));
        svg.append(text(bx + bw, y, value.toFixed(2), { size: 18, mono: true, anchor: 'end', weight: 600, fill: C.text }));
        svg.append(text(bx + bw, y + 18, note, { size: 13, anchor: 'end', mono: true, fill: C.faint }));
        bar(bx, y + 26, bw, value, 5, color);
      });

      svg.append(line(bx, 300, bx + bw, 300, { stroke: C.line, sw: 1 }));
      svg.append(text(bx, 328, 'total loss', { size: 17, fill: C.text }));
      svg.append(text(bx + bw, 328, total.toFixed(2), { size: 26, mono: true, anchor: 'end', weight: 650, fill: C.text }));
      bar(bx, 340, bw, total, 8, C.violet, { h: 12 });

      // ---------- the curve ----------
      const cy = 388;
      svg.append(text(bx, cy, 'LOSS CURVE', { size: 16, fill: C.faint, letter: '0.1em' }));
      const cx2 = bx + 110;
      const cw2 = bw - 110;
      const chh = 54;
      svg.append(rect(cx2, cy - 14, cw2, chh, { fill: 'var(--surface)', stroke: C.line, sw: 1, rx: 6 }));
      const hist = state.history;
      if (hist.length) {
        const max = Math.max(...hist, 1);
        const pts = hist.map((v, i) => [cx2 + 4 + (i / Math.max(1, hist.length - 1)) * (cw2 - 8), cy + chh - 18 - (v / max) * (chh - 16)]);
        if (pts.length > 1) {
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
          el.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
          el.setAttribute('fill', 'none');
          el.setAttribute('stroke', C.green);
          el.setAttribute('stroke-width', '2.5');
          svg.append(el);
        }
        const last = pts[pts.length - 1];
        svg.append(rect(last[0] - 3.5, last[1] - 3.5, 7, 7, { fill: C.green, rx: 1 }));
      } else {
        svg.append(text(cx2 + 10, cy + 20, 'train a step to start the curve', { size: 14, fill: C.faint }));
      }
    }

    info.innerHTML = '';
    for (const [label, value] of [
      ['total', total.toFixed(2)],
      ['box', boxLoss.toFixed(2)],
      ['obj', objLoss.toFixed(2)],
      ['cls', clsLoss.toFixed(2)],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
  }

  const trainBtn = document.createElement('button');
  trainBtn.type = 'button';
  trainBtn.className = 'nav-btn next';
  trainBtn.style.height = '30px';
  trainBtn.style.fontSize = '12px';
  trainBtn.textContent = 'Train one step';
  trainBtn.addEventListener('click', train);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'nav-btn';
  resetBtn.style.height = '30px';
  resetBtn.style.fontSize = '12px';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => {
    Object.assign(state, { dx: 46, dy: -30, dw: 70, dh: -34, obj: 0.62, cls: 0.71, history: [] });
    render();
  });

  render();
  wrap.append(info, controlsBar(trainBtn, resetBtn));
  return { el: wrap };
}
