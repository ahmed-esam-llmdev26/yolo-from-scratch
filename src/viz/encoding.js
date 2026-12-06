import { vizFrame, controlsBar, group, text, rect, gridLines, bbox, C } from './kit.js';
import { streetScene, IMAGE } from './scene.js';
import { slider, readout } from '../ui/dom.js';

const S = 7;

export default function encoding(props = {}) {
  const { wrap, svg } = vizFrame();
  const state = { cx: 0.28, cy: 0.71, w: 0.33, h: 0.24, conf: 0.86 };
  Object.assign(state, props.box || {});

  const info = readout([['cell', '—'], ['tx, ty', '—'], ['tw, th', '—']]);

  function render() {
    svg.innerHTML = '';
    svg.append(streetScene({ dim: 0.55 }));
    svg.append(
      group(
        {},
        rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { fill: 'var(--bg)', opacity: 0.3 }),
        gridLines(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, S, S, { stroke: C.text, opacity: 0.2 })
      )
    );

    const cw = IMAGE.w / S;
    const ch = IMAGE.h / S;
    const col = Math.min(S - 1, Math.floor(state.cx * S));
    const row = Math.min(S - 1, Math.floor(state.cy * S));
    const tx = state.cx * S - col;
    const ty = state.cy * S - row;

    svg.append(rect(IMAGE.x + col * cw, IMAGE.y + row * ch, cw, ch, { fill: C.accent, opacity: 0.16 }));
    svg.append(rect(IMAGE.x + col * cw, IMAGE.y + row * ch, cw, ch, { stroke: C.accent, sw: 2.5 }));

    const box = [
      IMAGE.x + (state.cx - state.w / 2) * IMAGE.w,
      IMAGE.y + (state.cy - state.h / 2) * IMAGE.h,
      state.w * IMAGE.w,
      state.h * IMAGE.h,
    ];
    svg.append(bbox(box, { color: C.accent, label: 'car', conf: state.conf }));
    svg.append(rect(box[0] + box[2] / 2 - 4, box[1] + box[3] / 2 - 4, 8, 8, { fill: C.accent, rx: 2 }));

    svg.append(
      text(IMAGE.x + IMAGE.w / 2, IMAGE.y + IMAGE.h + 42, `cell (${row}, ${col}) holds the object's centre`, {
        size: 18,
        anchor: 'middle',
        fill: C.faint,
      })
    );

    info.innerHTML = '';
    const items = [
      ['cell', `(${row}, ${col})`],
      ['tx, ty', `${tx.toFixed(2)}, ${ty.toFixed(2)}`],
      ['tw, th', `${state.w.toFixed(2)}, ${state.h.toFixed(2)}`],
      ['conf', state.conf.toFixed(2)],
    ];
    for (const [label, value] of items) {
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
