import { vizFrame, controlsBar, group, text, rect, line, C } from './kit.js';
import { segmented } from '../ui/dom.js';
import { slider, readout } from '../ui/dom.js';

const IN = 9;
const OUT = IN - 2;

const KERNELS = {
  vertical: { name: 'vertical edge', m: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
  horizontal: { name: 'horizontal edge', m: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },
  blur: { name: 'blur', m: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
  sharpen: { name: 'sharpen', m: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
};

function inputValue(row, col) {
  const cx = 4;
  const cy = 4;
  const d = Math.hypot(col - cx, row - cy);
  return d < 2.6 ? 0.95 : 0.12;
}

function convolve(kernel, row, col) {
  let sum = 0;
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) sum += inputValue(row + r, col + c) * kernel[r][c];
  }
  return sum;
}

function valueColor(v) {
  const clamped = Math.max(-1, Math.min(1, v));
  if (clamped >= 0) {
    const t = clamped;
    return `rgba(198, 242, 78, ${0.12 + t * 0.8})`;
  }
  return `rgba(255, 107, 107, ${0.12 + Math.abs(clamped) * 0.8})`;
}

export default function convolution(props = {}) {
  const { wrap, svg } = vizFrame();
  let kernelName = props.kernel || 'vertical';
  let pos = props.pos ?? 24; // 0..48 in row-major order over the 7x7 output

  const info = readout([['window', '—'], ['sum', '—']]);

  function render() {
    const kernel = KERNELS[kernelName].m;
    const row = Math.floor(pos / OUT);
    const col = pos % OUT;
    svg.innerHTML = '';

    // ---- input ----
    const cell = 38;
    const inX = 60;
    const inY = 190;
    svg.append(text(inX, inY - 22, '9 x 9 input', { size: 16, fill: C.faint, letter: '0.06em' }));
    for (let r = 0; r < IN; r += 1) {
      for (let c = 0; c < IN; c += 1) {
        const v = inputValue(r, c);
        svg.append(rect(inX + c * cell, inY + r * cell, cell - 2, cell - 2, { fill: `rgba(200, 220, 240, ${0.08 + v * 0.75})` }));
      }
    }
    svg.append(rect(inX + col * cell - 2, inY + row * cell - 2, cell * 3 + 2, cell * 3 + 2, { stroke: C.accent, sw: 3, rx: 3 }));

    // ---- kernel ----
    const kx = 470;
    const ky = 236;
    const kcell = 46;
    svg.append(text(kx + (kcell * 3) / 2, ky - 40, 'kernel', { size: 16, fill: C.faint, anchor: 'middle', letter: '0.06em' }));
    svg.append(text(kx + (kcell * 3) / 2, ky - 18, KERNELS[kernelName].name, { size: 15, fill: C.accent, anchor: 'middle' }));
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const v = kernel[r][c];
        svg.append(rect(kx + c * kcell, ky + r * kcell, kcell - 2, kcell - 2, { fill: v === 0 ? 'var(--surface-2)' : v > 0 ? 'rgba(198,242,78,.2)' : 'rgba(255,107,107,.2)', rx: 3 }));
        svg.append(text(kx + c * kcell + kcell / 2, ky + r * kcell + kcell / 2 + 5, String(Number(v.toFixed(2))), { size: 14, anchor: 'middle', mono: true, fill: C.text }));
      }
    }

    // ---- output ----
    const oX = 660;
    const oY = 190;
    const oCell = 38;
    svg.append(text(oX, oY - 22, '7 x 7 feature map', { size: 16, fill: C.faint, letter: '0.06em' }));
    for (let r = 0; r < OUT; r += 1) {
      for (let c = 0; c < OUT; c += 1) {
        const v = convolve(kernel, r, c);
        const isCurrent = r === row && c === col;
        svg.append(rect(oX + c * oCell, oY + r * oCell, oCell - 2, oCell - 2, { fill: valueColor(v) }));
        if (isCurrent) {
          svg.append(rect(oX + c * oCell - 2, oY + r * oCell - 2, oCell + 2, oCell + 2, { stroke: C.text, sw: 2.5, rx: 3 }));
        }
        svg.append(
          text(oX + c * oCell + oCell / 2, oY + r * oCell + oCell / 2 + 4, v.toFixed(1), {
            size: 11,
            anchor: 'middle',
            mono: true,
            fill: Math.abs(v) > 0.5 ? 'var(--bg)' : C.dim,
          })
        );
      }
    }

    // arrows
    svg.append(line(inX + IN * cell + 16, inY + 150, kx - 20, ky + 60, { stroke: C.faint, sw: 2, dash: '4 6' }));
    svg.append(line(kx + 150, ky + 60, oX - 24, inY + 150, { stroke: C.faint, sw: 2, dash: '4 6' }));

    // arithmetic for the selected window
    let sum = 0;
    const terms = [];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const product = inputValue(row + r, col + c) * kernel[r][c];
        sum += product;
        if (kernel[r][c] !== 0) terms.push(product.toFixed(2));
      }
    }
    info.innerHTML = '';
    info.append(
      (() => {
        const span = document.createElement('span');
        span.innerHTML = `cell <b>(${row}, ${col})</b>`;
        return span;
      })(),
      (() => {
        const span = document.createElement('span');
        span.innerHTML = `sum <b>${sum.toFixed(2)}</b>`;
        return span;
      })(),
      (() => {
        const span = document.createElement('span');
        span.textContent = `${terms.length} products`;
        return span;
      })()
    );
  }

  const kernelTabs = segmented({
    ariaLabel: 'Kernel',
    value: kernelName,
    options: Object.entries(KERNELS).map(([value, k]) => ({ value, label: k.name })),
    onChange: (value) => {
      kernelName = value;
      render();
    },
  });

  const posSlider = slider({
    label: 'window',
    min: 0,
    max: OUT * OUT - 1,
    step: 1,
    value: pos,
    format: (v) => `${Math.floor(v / OUT) + 1},${(v % OUT) + 1}`,
    onInput: (v) => {
      pos = v;
      render();
    },
  });

  render();
  wrap.append(info, controlsBar(kernelTabs, posSlider));
  return { el: wrap };
}
