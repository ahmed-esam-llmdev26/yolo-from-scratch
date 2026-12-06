import { vizFrame, controlsBar, text, rect, line, circle, C, iou } from './kit.js';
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
  const { wrap, svg } = vizFrame();
  let anchors = START.map((a) => [...a]);
  let iteration = 0;
  let assignment = null;

  const info = readout([['iteration', '0'], ['anchors', '—'], ['mean IoU', '—']]);
  const plot = { x: 90, y: 60, w: 560, h: 500 };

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

  function render() {
    if (!assignment) assign();
    svg.innerHTML = '';
    svg.append(
      text(plot.x, 34, 'every ground-truth box, plotted by shape', { size: 17, fill: C.faint, letter: '0.05em' }),
      text(plot.x + plot.w, 34, 'width →', { size: 15, fill: C.faint, anchor: 'end' })
    );
    svg.append(text(plot.x - 14, plot.y + plot.h + 34, 'height ↑', { size: 15, fill: C.faint, anchor: 'end' }));

    svg.append(rect(plot.x, plot.y, plot.w, plot.h, { fill: 'var(--surface)', opacity: 0.6, rx: 8 }));
    for (let i = 1; i < 5; i += 1) {
      svg.append(line(plot.x + (plot.w / 5) * i, plot.y, plot.x + (plot.w / 5) * i, plot.y + plot.h, { stroke: C.line, sw: 1 }));
      svg.append(line(plot.x, plot.y + (plot.h / 5) * i, plot.x + plot.w, plot.y + (plot.h / 5) * i, { stroke: C.line, sw: 1 }));
    }

    POINTS.forEach((p, idx) => {
      svg.append(circle(plot.x + p[0] * plot.w, plot.y + plot.h - p[1] * plot.h, 8, { fill: CLUSTER_COLORS[assignment[idx]], opacity: 0.85 }));
    });

    anchors.forEach((a, i) => {
      const cx = plot.x + a[0] * plot.w;
      const cy = plot.y + plot.h - a[1] * plot.h;
      svg.append(circle(cx, cy, 17, { stroke: CLUSTER_COLORS[i], sw: 3 }));
      svg.append(line(cx - 26, cy, cx + 26, cy, { stroke: CLUSTER_COLORS[i], sw: 2, dash: '5 5' }));
      svg.append(line(cx, cy - 26, cx, cy + 26, { stroke: CLUSTER_COLORS[i], sw: 2, dash: '5 5' }));
      svg.append(text(cx + 22, cy - 22, `A${i + 1}`, { size: 16, mono: true, fill: CLUSTER_COLORS[i] }));
    });

    const px = 720;
    svg.append(text(px, 34, 'what the anchors look like', { size: 17, fill: C.faint, letter: '0.05em' }));
    anchors.forEach((a, i) => {
      const boxW = a[0] * 220;
      const boxH = a[1] * 220;
      const x = px + 20;
      const y = 80 + i * 150;
      svg.append(rect(x, y, boxW, boxH, { stroke: CLUSTER_COLORS[i], sw: 2.5, rx: 4 }));
      svg.append(text(x, y - 10, `anchor ${i + 1}: ${a[0].toFixed(2)} x ${a[1].toFixed(2)}`, { size: 14, mono: true, fill: CLUSTER_COLORS[i] }));
    });

    svg.append(
      text(
        plot.x + plot.w / 2,
        plot.y + plot.h + 40,
        iteration === 0 ? 'initial guesses: three anchor shapes' : `after ${iteration} iteration${iteration > 1 ? 's' : ''}: anchors moved to the average of their boxes`,
        { size: 17, anchor: 'middle', fill: C.faint }
      )
    );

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
