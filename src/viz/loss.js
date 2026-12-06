import { vizFrame, controlsBar, text, rect, bbox, C, iou } from './kit.js';
import { readout } from '../ui/dom.js';

export default function loss() {
  const { wrap, svg } = vizFrame();
  const state = { dx: 46, dy: -30, dw: 70, dh: -34, obj: 0.62, cls: 0.71, history: [] };
  const GT = [120, 140, 300, 190];

  const info = readout([['total', '—'], ['box', '—'], ['obj', '—'], ['cls', '—']]);

  function prediction() {
    return [GT[0] + state.dx, GT[1] + state.dy, Math.max(40, GT[2] + state.dw), Math.max(40, GT[3] + state.dh)];
  }

  function losses() {
    const boxLoss = 1 - iou(GT, prediction());
    const objLoss = (1 - state.obj) ** 2;
    const clsLoss = (1 - state.cls) ** 2;
    return { boxLoss, objLoss, clsLoss, total: 5 * boxLoss + objLoss + clsLoss };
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

  function render() {
    const { boxLoss, objLoss, clsLoss, total } = losses();
    svg.innerHTML = '';

    svg.append(rect(60, 80, 520, 420, { fill: 'var(--surface)', rx: 12, stroke: C.line, sw: 1.5 }));
    svg.append(bbox(GT, { color: C.green, label: 'ground truth' }));
    svg.append(bbox(prediction(), { color: C.accent, label: 'prediction', conf: state.obj }));
    svg.append(text(320, 470, 'what the model guessed vs what it should have said', { size: 16, anchor: 'middle', fill: C.faint }));

    const bx = 640;
    svg.append(text(bx, 74, 'loss after this step', { size: 17, fill: C.faint, letter: '0.05em' }));
    const rows = [
      ['box', 5 * boxLoss, C.cyan],
      ['objectness', objLoss, C.accent],
      ['class', clsLoss, C.amber],
    ];
    rows.forEach(([label, value, color], i) => {
      const y = 120 + i * 76;
      svg.append(text(bx, y - 8, label, { size: 16, fill: C.dim }));
      svg.append(text(bx + 300, y - 8, value.toFixed(2), { size: 16, mono: true, anchor: 'end', fill: C.text }));
      svg.append(rect(bx, y, 300, 18, { fill: 'var(--surface-2)', rx: 9 }));
      svg.append(rect(bx, y, Math.max(2, Math.min(300, value * 120)), 18, { fill: color, rx: 9, opacity: 0.85 }));
    });

    const totalY = 370;
    svg.append(text(bx, totalY - 10, 'total loss', { size: 16, fill: C.dim }));
    svg.append(text(bx + 300, totalY - 10, total.toFixed(2), { size: 22, mono: true, anchor: 'end', fill: C.text, weight: 650 }));
    svg.append(rect(bx, totalY, 300, 20, { fill: 'var(--surface-2)', rx: 10 }));
    svg.append(rect(bx, totalY, Math.max(2, Math.min(300, total * 60)), 20, { fill: C.violet, rx: 10 }));

    const cx = 640;
    const cy = 440;
    svg.append(text(cx, cy - 12, 'loss curve', { size: 14, fill: C.faint }));
    svg.append(rect(cx, cy, 300, 70, { fill: 'var(--surface)', rx: 8 }));
    if (state.history.length > 1) {
      const max = Math.max(...state.history);
      const points = state.history.map((v, i) => `${cx + (i / Math.max(1, state.history.length - 1)) * 292 + 4},${cy + 66 - (v / Math.max(1, max)) * 60}`);
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      el.setAttribute('points', points.join(' '));
      el.setAttribute('fill', 'none');
      el.setAttribute('stroke', C.green);
      el.setAttribute('stroke-width', '2.5');
      svg.append(el);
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
