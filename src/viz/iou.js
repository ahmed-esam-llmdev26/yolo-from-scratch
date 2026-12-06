import { vizFrame, controlsBar, group, text, rect, line, bbox, iou, intersection, C, clientToSvg } from './kit.js';
import { readout } from '../ui/dom.js';

const DEFAULT_A = [250, 170, 270, 200];
const DEFAULT_B = [360, 270, 270, 200];

export default function iouWidget(props = {}) {
  const { wrap, svg } = vizFrame();
  let a = [...(props.a || DEFAULT_A)];
  let b = [...(props.b || DEFAULT_B)];
  let drag = null;

  const info = readout([['IoU', '—'], ['intersection', '—'], ['union', '—']]);

  function render() {
    const value = iou(a, b);
    const inter = intersection(a, b);
    svg.innerHTML = '';

    // backdrop grid
    for (let x = 40; x < 1000; x += 60) svg.append(line(x, 30, x, 590, { stroke: C.line, sw: 1, opacity: 0.35 }));
    for (let y = 30; y < 600; y += 60) svg.append(line(40, y, 960, y, { stroke: C.line, sw: 1, opacity: 0.35 }));

    svg.append(rect(inter[0], inter[1], inter[2], inter[3], { fill: C.violet, opacity: 0.28 }));
    svg.append(bbox(a, { color: C.cyan, label: 'box A', sw: 3 }));
    svg.append(bbox(b, { color: C.accent, label: 'box B', sw: 3 }));

    svg.append(
      text(60, 74, `IoU ${value.toFixed(2)}`, {
        size: 42,
        weight: 650,
        mono: true,
        fill: value > 0.5 ? C.green : value > 0.2 ? C.amber : C.red,
      })
    );
    svg.append(text(62, 104, value > 0.5 ? 'almost the same object' : value > 0.2 ? 'overlapping, probably different' : 'two separate objects', { size: 18, fill: C.faint }));

    // drag handles
    for (const [key, box, color] of [
      ['a', a, C.cyan],
      ['b', b, C.accent],
    ]) {
      const handle = rect(box[0], box[1], box[2], box[3], { fill: 'transparent', stroke: color, sw: 0 });
      handle.style.cursor = 'grab';
      handle.addEventListener('pointerdown', (event) => {
        const p = clientToSvg(svg, event);
        drag = { key, dx: p.x - box[0], dy: p.y - box[1] };
        svg.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      svg.append(handle);
    }

    info.innerHTML = '';
    const items = [
      ['IoU', value.toFixed(3)],
      ['intersection', `${Math.round(inter[2] * inter[3])} px`],
      ['union', `${Math.round(a[2] * a[3] + b[2] * b[3] - inter[2] * inter[3])} px`],
    ];
    for (const [label, v] of items) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${v}</b>`;
      info.append(span);
    }
  }

  svg.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const p = clientToSvg(svg, event);
    const box = drag.key === 'a' ? a : b;
    box[0] = Math.max(0, Math.min(1000 - box[2], p.x - drag.dx));
    box[1] = Math.max(0, Math.min(620 - box[3], p.y - drag.dy));
    render();
  });
  svg.addEventListener('pointerup', () => {
    drag = null;
  });
  svg.addEventListener('pointercancel', () => {
    drag = null;
  });

  const presets = [
    ['same object', [250, 170, 270, 200], [290, 200, 270, 200]],
    ['half over', [250, 170, 270, 200], [360, 270, 270, 200]],
    ['touching', [250, 170, 270, 200], [520, 370, 270, 200]],
    ['apart', [200, 150, 240, 180], [600, 380, 220, 170]],
  ];
  const bar = document.createElement('div');
  bar.className = 'viz-controls';
  for (const [label, boxA, boxB] of presets) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-btn';
    btn.style.height = '30px';
    btn.style.fontSize = '12px';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      a = [...boxA];
      b = [...boxB];
      render();
    });
    bar.append(btn);
  }

  render();
  wrap.append(info, bar);
  return { el: wrap };
}
