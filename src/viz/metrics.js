import { vizFrame, controlsBar, text, rect, line, bbox, group, C } from './kit.js';
import { streetScene, IMAGE } from './scene.js';
import { slider, readout } from '../ui/dom.js';

const DETECTIONS = [
  { cls: 'car', score: 0.94, tp: true, box: [112, 396, 326, 144] },
  { cls: 'person', score: 0.91, tp: true, box: [596, 160, 98, 190] },
  { cls: 'car', score: 0.86, tp: false, box: [436, 120, 150, 190] },
  { cls: 'dog', score: 0.8, tp: true, box: [750, 270, 120, 80] },
  { cls: 'person', score: 0.7, tp: false, box: [512, 108, 62, 140] },
  { cls: 'dog', score: 0.55, tp: false, box: [820, 300, 92, 70] },
];

const TOTAL_GT = 3;
const COLORS = { car: C.cyan, person: C.accent, dog: C.amber };

function curve() {
  const points = [];
  for (let i = 0; i <= 20; i += 1) {
    const threshold = i / 20;
    const tp = DETECTIONS.filter((d) => d.tp && d.score >= threshold).length;
    const fp = DETECTIONS.filter((d) => !d.tp && d.score >= threshold).length;
    const precision = tp + fp === 0 ? 1 : tp / (tp + fp);
    const recall = tp / TOTAL_GT;
    points.push({ threshold, precision, recall, tp, fp });
  }
  return points;
}

export default function metrics(props = {}) {
  const { wrap, svg } = vizFrame();
  let threshold = props.threshold ?? 0.5;

  const info = readout([['precision', '—'], ['recall', '—'], ['AP', '—']]);

  function render() {
    const tp = DETECTIONS.filter((d) => d.tp && d.score >= threshold).length;
    const fp = DETECTIONS.filter((d) => !d.tp && d.score >= threshold).length;
    const fn = TOTAL_GT - tp;
    const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
    const recall = tp / TOTAL_GT;
    const points = curve();

    svg.innerHTML = '';

    // scene
    const scene = group({ transform: 'translate(10 34) scale(0.56)' });
    scene.append(streetScene({ dim: 0.35 }));
    for (const detection of DETECTIONS) {
      const visible = detection.score >= threshold;
      const [x, y, w, h] = detection.box;
      const box = [IMAGE.x + x, IMAGE.y + y, w, h];
      if (!visible) {
        scene.append(bbox(box, { color: C.faint, opacity: 0.35, sw: 1.5, label: `${detection.score.toFixed(2)}` }));
      } else {
        scene.append(
          bbox(box, {
            color: detection.tp ? C.green : C.red,
            sw: 3,
            label: `${detection.cls} ${detection.score.toFixed(2)}`,
          })
        );
      }
    }
    svg.append(scene);

    svg.append(
      text(20, 600, `threshold ${threshold.toFixed(2)}:  TP ${tp}   FP ${fp}   FN ${fn}`, {
        size: 17,
        mono: true,
        fill: C.faint,
      })
    );

    // PR curve
    const chart = { x: 660, y: 110, w: 300, h: 300 };
    svg.append(rect(chart.x, chart.y, chart.w, chart.h, { fill: 'var(--surface)', rx: 10, stroke: C.line, sw: 1 }));
    svg.append(text(chart.x, chart.y - 16, 'precision / recall', { size: 16, fill: C.faint }));
    svg.append(text(chart.x + chart.w, chart.y + chart.h + 28, 'recall →', { size: 14, fill: C.faint, anchor: 'end' }));
    svg.append(text(chart.x - 10, chart.y - 4, 'precision ↑', { size: 14, fill: C.faint, anchor: 'end' }));

    const px = (r) => chart.x + r * chart.w;
    const py = (p) => chart.y + chart.h - p * chart.h;

    for (let i = 0; i <= 4; i += 1) {
      svg.append(line(chart.x, py(i / 4), chart.x + chart.w, py(i / 4), { stroke: C.line, sw: 1, opacity: 0.6 }));
      svg.append(line(px(i / 4), chart.y, px(i / 4), chart.y + chart.h, { stroke: C.line, sw: 1, opacity: 0.6 }));
    }

    const sorted = [...points].sort((a, b) => a.recall - b.recall);
    const poly = sorted.map((p) => `${px(p.recall)},${py(p.precision)}`).join(' ');
    svg.append(
      (() => {
        const area = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        area.setAttribute('points', `${px(0)},${py(0)} ${poly} ${px(sorted[sorted.length - 1].recall)},${py(0)}`);
        area.setAttribute('fill', C.accent);
        area.setAttribute('opacity', '0.12');
        return area;
      })()
    );
    svg.append(
      (() => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        el.setAttribute('points', poly);
        el.setAttribute('fill', 'none');
        el.setAttribute('stroke', C.accent);
        el.setAttribute('stroke-width', '2.5');
        return el;
      })()
    );

    const current = points.reduce((best, p) => (Math.abs(p.threshold - threshold) < Math.abs(best.threshold - threshold) ? p : best), points[0]);
    svg.append(line(chart.x, py(current.precision), chart.x + chart.w, py(current.precision), { stroke: C.cyan, sw: 1, dash: '4 4', opacity: 0.5 }));
    svg.append(line(px(current.recall), chart.y, px(current.recall), chart.y + chart.h, { stroke: C.cyan, sw: 1, dash: '4 4', opacity: 0.5 }));
    svg.append(
      (() => {
        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', px(current.recall));
        dot.setAttribute('cy', py(current.precision));
        dot.setAttribute('r', '7');
        dot.setAttribute('fill', C.cyan);
        return dot;
      })()
    );

    // AP: area under the PR curve (all-point interpolation)
    const interpolated = [];
    for (let r = 0; r <= 1.0001; r += 0.01) {
      let best = 0;
      for (const p of points) if (p.recall >= r) best = Math.max(best, p.precision);
      interpolated.push(best);
    }
    const ap = interpolated.reduce((a, b) => a + b, 0) / interpolated.length;
    svg.append(text(chart.x, chart.y + chart.h + 60, `AP ≈ ${ap.toFixed(2)}`, { size: 20, mono: true, fill: C.text, weight: 600 }));
    svg.append(text(chart.x, chart.y + chart.h + 84, 'area under this curve, over all thresholds', { size: 13, fill: C.faint }));

    info.innerHTML = '';
    for (const [label, value] of [
      ['precision', precision.toFixed(2)],
      ['recall', recall.toFixed(2)],
      ['AP', ap.toFixed(2)],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
  }

  const tSlider = slider({
    label: 'confidence threshold',
    min: 0,
    max: 0.95,
    step: 0.05,
    value: threshold,
    onInput: (v) => {
      threshold = v;
      render();
    },
  });

  render();
  wrap.append(info, controlsBar(tSlider));
  return { el: wrap };
}
