import { vizFrame, controlsBar, text, rect, line, circle, C, iou, isPhone } from './kit.js';
import { readout } from '../ui/dom.js';

const POINTS = [
  [0.16, 0.12], [0.2, 0.14], [0.14, 0.18], [0.3, 0.22], [0.34, 0.2], [0.26, 0.3],
  [0.48, 0.42], [0.52, 0.38], [0.44, 0.5], [0.72, 0.68], [0.78, 0.62], [0.66, 0.74],
];

const START = [
  [0.2, 0.2],
  [0.45, 0.45],
  [0.75, 0.75],
];

const CLUSTER_COLORS = [C.cyan, C.accent, C.amber];

export default function anchors() {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 292 } : { w: 1000, h: 520 });
  let anchors = START.map((a) => [...a]);
  let iteration = 0;
  let assignment = null;

  const info = readout([['iteration', '0'], ['anchors', '—'], ['mean IoU', '—']]);
  const plot = phone ? { x: 46, y: 30, w: 292, h: 156 } : { x: 74, y: 66, w: 500, h: 380 };

  function assign() {
    assignment = POINTS.map((p) => {
      let best = 0;
      let bestD = Infinity;
      anchors.forEach((a, i) => {
        const d = (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    });
  }

  function iterate() {
    assign();
    anchors = anchors.map((a, i) => {
      const members = POINTS.filter((_, idx) => assignment[idx] === i);
      if (!members.length) return a;
      return members.reduce((acc, p) => [acc[0] + p[0] / members.length, acc[1] + p[1] / members.length], [0, 0]);
    });
    iteration += 1;
    render();
  }

  function meanIoU() {
    if (!assignment) return null;
    const total = POINTS.reduce((sum, p, idx) => {
      const anchor = anchors[assignment[idx]];
      return sum + iou([0, 0, p[0] * 400, p[1] * 400], [0, 0, anchor[0] * 400, anchor[1] * 400]);
    }, 0);
    return total / POINTS.length;
  }

  const sx = (v) => plot.x + v * plot.w;
  const sy = (v) => plot.y + plot.h - v * plot.h;

  function render() {
    if (!assignment) assign();
    svg.innerHTML = '';

    // ---------- the plot ----------
    svg.append(text(phone ? 12 : 12, 20, 'EVERY GROUND-TRUTH BOX, PLOTTED BY SHAPE', { size: phone ? 9 : 15, fill: C.faint, letter: '0.1em' }));

    svg.append(rect(plot.x, plot.y, plot.w, plot.h, { fill: 'var(--surface)', opacity: 0.55, rx: 6 }));
    const ticks = phone ? [0.5, 1] : [0.25, 0.5, 0.75, 1];
    for (const t of ticks) {
      svg.append(line(sx(t), plot.y, sx(t), plot.y + plot.h, { stroke: C.line, sw: 1 }));
      svg.append(line(plot.x, sy(t), plot.x + plot.w, sy(t), { stroke: C.line, sw: 1 }));
      svg.append(text(sx(t), plot.y + plot.h + (phone ? 12 : 18), String(t), { size: phone ? 8 : 13, mono: true, anchor: 'middle', fill: C.faint }));
      svg.append(text(plot.x - (phone ? 5 : 9), sy(t) + 4, String(t), { size: phone ? 8 : 13, mono: true, anchor: 'end', fill: C.faint }));
    }
    svg.append(text(plot.x + plot.w, plot.y + plot.h + (phone ? 24 : 40), 'width →', { size: phone ? 9 : 14, anchor: 'end', fill: C.faint }));
    svg.append(text(phone ? 12 : plot.x - 46, phone ? 44 : plot.y - 12, 'height ↑', { size: phone ? 9 : 14, fill: C.faint }));

    // which anchor each box belongs to
    POINTS.forEach((p, idx) => {
      const a = anchors[assignment[idx]];
      svg.append(line(sx(p[0]), sy(p[1]), sx(a[0]), sy(a[1]), { stroke: CLUSTER_COLORS[assignment[idx]], sw: 1, opacity: 0.32 }));
    });
    POINTS.forEach((p, idx) => {
      svg.append(circle(sx(p[0]), sy(p[1]), phone ? 3.2 : 6, { fill: CLUSTER_COLORS[assignment[idx]], opacity: 0.9 }));
    });

    anchors.forEach((a, i) => {
      const cx = sx(a[0]);
      const cy = sy(a[1]);
      const r = phone ? 8 : 15;
      svg.append(circle(cx, cy, r, { fill: 'var(--bg)', opacity: 0.75 }));
      svg.append(circle(cx, cy, r, { stroke: CLUSTER_COLORS[i], sw: phone ? 1.8 : 2.5 }));
      svg.append(line(cx - r * 1.5, cy, cx + r * 1.5, cy, { stroke: CLUSTER_COLORS[i], sw: 1.5, dash: '4 4' }));
      svg.append(line(cx, cy - r * 1.5, cx, cy + r * 1.5, { stroke: CLUSTER_COLORS[i], sw: 1.5, dash: '4 4' }));
      svg.append(text(cx + r + 4, cy - r - 2, `A${i + 1}`, { size: phone ? 9 : 15, mono: true, fill: CLUSTER_COLORS[i] }));
    });

    // ---------- the shapes those anchors stand for ----------
    if (phone) {
      svg.append(text(12, 232, 'WHAT THEY LOOK LIKE', { size: 9, fill: C.faint, letter: '0.1em' }));
      anchors.forEach((a, i) => {
        const bx = 16 + i * 114;
        const base = 286;
        const k = 52;
        const w = a[0] * k;
        const h = a[1] * k;
        svg.append(rect(bx, base - h, w, h, { stroke: CLUSTER_COLORS[i], sw: 1.6, rx: 2 }));
        svg.append(text(bx + w + 5, base - 4, `${a[0].toFixed(2)}x${a[1].toFixed(2)}`, { size: 8, mono: true, fill: CLUSTER_COLORS[i] }));
      });
    } else {
      const px = 640;
      const pw = 320;
      svg.append(text(px, 66, 'WHAT THOSE ANCHORS LOOK LIKE', { size: 15, fill: C.faint, letter: '0.1em' }));
      const counts = [0, 0, 0];
      POINTS.forEach((_, idx) => { counts[assignment[idx]] += 1; });
      anchors.forEach((a, i) => {
        const y = 96 + i * 132;
        const k = 150;
        const w = a[0] * k;
        const h = a[1] * k;
        svg.append(rect(px, y, pw, 116, { fill: 'var(--surface)', opacity: 0.5, stroke: C.line, sw: 1, rx: 8 }));
        svg.append(rect(px + 18, y + 104 - h, w, h, { stroke: CLUSTER_COLORS[i], sw: 2.4, rx: 3 }));
        svg.append(text(px + 190, y + 34, `anchor ${i + 1}`, { size: 15, fill: CLUSTER_COLORS[i], weight: 600 }));
        svg.append(text(px + 190, y + 58, `${a[0].toFixed(2)} x ${a[1].toFixed(2)}`, { size: 15, mono: true, fill: C.text }));
        svg.append(text(px + 190, y + 80, `${counts[i]} box${counts[i] === 1 ? '' : 'es'}`, { size: 13, fill: C.faint }));
      });
      svg.append(
        text(px, 500, iteration === 0 ? 'three guesses, before any boxes are assigned' : `after ${iteration} iteration${iteration > 1 ? 's' : ''}: each anchor is the mean of its boxes`, {
          size: 13,
          fill: C.faint,
        })
      );
    }

    const miou = meanIoU();
    info.innerHTML = '';
    for (const [label, value] of [
      ['iteration', String(iteration)],
      ['anchors', anchors.map((a) => `${a[0].toFixed(2)}x${a[1].toFixed(2)}`).join('  ')],
      ['mean IoU', miou == null ? '—' : miou.toFixed(2)],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
  }

  const iterBtn = document.createElement('button');
  iterBtn.type = 'button';
  iterBtn.className = 'nav-btn next';
  iterBtn.style.height = '30px';
  iterBtn.style.fontSize = '12px';
  iterBtn.textContent = 'Iterate k-means';
  iterBtn.addEventListener('click', iterate);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'nav-btn';
  resetBtn.style.height = '30px';
  resetBtn.style.fontSize = '12px';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => {
    anchors = START.map((a) => [...a]);
    iteration = 0;
    assignment = null;
    render();
  });

  render();
  wrap.append(info, controlsBar(iterBtn, resetBtn));
  return { el: wrap };
}
