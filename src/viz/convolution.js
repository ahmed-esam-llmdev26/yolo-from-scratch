import { vizFrame, controlsBar, group, text, rect, line, C, isPhone } from './kit.js';
import { segmented } from '../ui/dom.js';
import { slider, readout } from '../ui/dom.js';

const IN = 9;
const OUT = IN - 2;
const CELL = 44;

const KERNELS = {
  vertical: { name: 'vertical edge', m: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
  horizontal: { name: 'horizontal edge', m: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },
  blur: { name: 'blur', m: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
  sharpen: { name: 'sharpen', m: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
};

/* A 9 x 9 patch of a photo: a soft diagonal edge, dark on the left, bright on
   the right. Small enough to read every number, real enough that the kernels
   behave the way they do on a photograph. */
const PATCH = Array.from({ length: IN }, (_, r) =>
  Array.from({ length: IN }, (_, c) => {
    const edge = c - 3.6 - 0.35 * (r - 4);
    const v = 1 / (1 + Math.exp(-1.9 * edge));
    return 0.1 + 0.86 * v;
  })
);

function convolve(kernel, row, col) {
  let sum = 0;
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) sum += PATCH[row + r][col + c] * kernel[r][c];
  return sum;
}

function cellFill(v) {
  const t = Math.max(0, Math.min(1, v));
  return `color-mix(in srgb, var(--text) ${Math.round(8 + t * 74)}%, transparent)`;
}

function mapFill(v) {
  const clamped = Math.max(-1, Math.min(1, v));
  const t = Math.abs(clamped);
  const base = clamped >= 0 ? '198, 242, 78' : '255, 107, 107';
  return `rgba(${base}, ${0.1 + t * 0.82})`;
}

function stageLabel(x, y, kicker, title, anchor = 'start') {
  return group(
    {},
    text(x, y, kicker, { size: 17, fill: C.faint, anchor, letter: '0.08em' }),
    text(x, y + 26, title, { size: 22, fill: C.text, anchor, weight: 600 })
  );
}

export default function convolution(props = {}) {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 270 } : {});
  let kernelName = props.kernel || 'vertical';
  let pos = props.pos ?? 24;

  const info = readout([['cell', '—'], ['sum', '—'], ['products', '—']]);

  function renderPhone(kernel, row, col) {
    // a phone plate is short: the patch and the map side by side, the kernel
    // and its result underneath, and only the selected cell carries a number
    const cell = 15;
    const inX = 8;
    const inY = 22;
    svg.append(text(inX, 14, 'INPUT 9 x 9', { size: 10, fill: C.faint, letter: '0.1em' }));
    for (let r = 0; r < IN; r += 1) {
      for (let c = 0; c < IN; c += 1) {
        svg.append(rect(inX + c * cell, inY + r * cell, cell - 1, cell - 1, { fill: cellFill(PATCH[r][c]) }));
      }
    }
    svg.append(rect(inX + col * cell - 2, inY + row * cell - 2, cell * 3 + 3, cell * 3 + 3, { stroke: C.accent, sw: 2.5, rx: 3 }));

    const oX = 218;
    const oY = 22;
    const oCell = 19;
    svg.append(text(oX, 14, 'FEATURE MAP 7 x 7', { size: 10, fill: C.faint, letter: '0.1em' }));
    for (let r = 0; r < OUT; r += 1) {
      for (let c = 0; c < OUT; c += 1) {
        const v = convolve(kernel, r, c);
        const here = r === row && c === col;
        svg.append(rect(oX + c * oCell, oY + r * oCell, oCell - 1, oCell - 1, { fill: mapFill(v) }));
        if (here) {
          svg.append(rect(oX + c * oCell - 2, oY + r * oCell - 2, oCell + 3, oCell + 3, { stroke: C.text, sw: 2 }));
          svg.append(text(oX + c * oCell + oCell / 2, oY + r * oCell + oCell / 2 + 5, v.toFixed(1), { size: 12, anchor: 'middle', mono: true, fill: 'var(--bg)', weight: 600 }));
        }
      }
    }

    const kY = 186;
    svg.append(text(8, kY - 10, `KERNEL, ${KERNELS[kernelName].name.toUpperCase()}`, { size: 10, fill: C.faint, letter: '0.1em' }));
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const v = kernel[r][c];
        svg.append(rect(8 + c * 27, kY + r * 27, 26, 26, { fill: v === 0 ? 'var(--surface-2)' : v > 0 ? 'rgba(198,242,78,.18)' : 'rgba(255,107,107,.18)', stroke: C.line, sw: 1, rx: 2 }));
        svg.append(text(8 + c * 27 + 13, kY + r * 27 + 18, String(Number(v.toFixed(2))), { size: 12, anchor: 'middle', mono: true, fill: C.text }));
      }
    }
    let sum = 0;
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) sum += PATCH[row + r][col + c] * kernel[r][c];
    svg.append(text(106, kY + 50, '=', { size: 20, anchor: 'middle', fill: C.dim }));
    svg.append(rect(130, kY + 18, 104, 56, { fill: mapFill(sum), stroke: C.line, rx: 8 }));
    svg.append(text(182, kY + 55, sum.toFixed(2), { size: 24, anchor: 'middle', mono: true, weight: 600, fill: Math.abs(sum) > 0.5 ? 'var(--bg)' : C.text }));
  }

  function render() {
    const kernel = KERNELS[kernelName].m;
    const row = Math.floor(pos / OUT);
    const col = pos % OUT;
    svg.innerHTML = '';
    if (phone) {
      renderPhone(kernel, row, col);
      updateInfo(kernel, row, col);
      return;
    }

    // ---------- input 9 x 9 ----------
    const inX = 20;
    const inY = 122;
    const inCell = 44;
    svg.append(stageLabel(inX, 72, 'STAGE 1', 'the patch, as numbers'));
    for (let r = 0; r < IN; r += 1) {
      for (let c = 0; c < IN; c += 1) {
        svg.append(rect(inX + c * inCell, inY + r * inCell, inCell - 2, inCell - 2, { fill: cellFill(PATCH[r][c]) }));
      }
    }
    svg.append(rect(inX + col * inCell - 3, inY + row * inCell - 3, inCell * 3 + 4, inCell * 3 + 4, { stroke: C.accent, sw: 3, rx: 4 }));

    // ---------- middle: the kernel ----------
    const mx = 452;
    const kY = 122;
    const kCell = 44;
    svg.append(stageLabel(mx, 72, 'STAGE 2', 'the kernel'));
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const v = kernel[r][c];
        svg.append(rect(mx + c * kCell, kY + r * kCell, kCell - 2, kCell - 2, { fill: v === 0 ? 'var(--surface-2)' : v > 0 ? 'rgba(198,242,78,.18)' : 'rgba(255,107,107,.18)', stroke: C.line, sw: 1, rx: 3 }));
        svg.append(text(mx + c * kCell + kCell / 2, kY + r * kCell + kCell / 2 + 6, String(Number(v.toFixed(2))), { size: 17, anchor: 'middle', mono: true, fill: C.text }));
      }
    }

    let sum = 0;
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) sum += PATCH[row + r][col + c] * kernel[r][c];
    svg.append(text(mx + kCell * 1.5, kY + kCell * 3 + 34, '=', { size: 26, anchor: 'middle', fill: C.dim }));
    svg.append(rect(mx + 4, kY + kCell * 3 + 52, kCell * 3 - 8, 74, { fill: mapFill(sum), stroke: C.line, rx: 10 }));
    svg.append(text(mx + kCell * 1.5, kY + kCell * 3 + 52 + 48, sum.toFixed(2), { size: 32, anchor: 'middle', mono: true, weight: 600, fill: Math.abs(sum) > 0.5 ? 'var(--bg)' : C.text }));

    // ---------- output 7 x 7 ----------
    const oX = 628;
    const oY = 130;
    const oCell = 38;
    svg.append(stageLabel(oX, 72, 'STAGE 3', 'the feature map'));
    for (let r = 0; r < OUT; r += 1) {
      for (let c = 0; c < OUT; c += 1) {
        const v = convolve(kernel, r, c);
        const here = r === row && c === col;
        svg.append(rect(oX + c * oCell, oY + r * oCell, oCell - 2, oCell - 2, { fill: mapFill(v) }));
        if (here) svg.append(rect(oX + c * oCell - 3, oY + r * oCell - 3, oCell + 4, oCell + 4, { stroke: C.text, sw: 2.5, rx: 4 }));
        svg.append(text(oX + c * oCell + oCell / 2, oY + r * oCell + oCell / 2 + 5, v.toFixed(1), { size: 14, anchor: 'middle', mono: true, fill: Math.abs(v) > 0.55 ? 'var(--bg)' : C.dim }));
      }
    }

    // connector: the window in the patch, and the cell it produces
    svg.append(line(mx + kCell * 3 + 4, kY + kCell * 1.5, oX - 12, oY + (row + 0.5) * oCell, { stroke: C.accent, sw: 2, dash: '5 7', opacity: 0.35 }));

    // ---------- worked arithmetic ----------
    const terms = [];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const k = kernel[r][c];
        if (k === 0) continue;
        terms.push(`${PATCH[row + r][col + c].toFixed(2)}x${Number(k.toFixed(2))}`);
      }
    }
    // legends
    svg.append(text(980, 452, 'patch: dark 0.00 to bright 1.00', { size: 15, fill: C.faint, anchor: 'end' }));
    for (let i = 0; i < 24; i += 1) {
      svg.append(rect(680 + i * 12.5, 462, 13, 8, { fill: `rgba(255,255,255,${(i / 23).toFixed(2)})` }));
    }
    svg.append(text(980, 500, 'map: green positive, red negative', { size: 15, fill: C.faint, anchor: 'end' }));
    svg.append(text(980, 528, 'the window slides one cell at a time', { size: 15, fill: C.faint, anchor: 'end' }));

    svg.append(text(inX, 560, `cell (${row + 1}, ${col + 1}) of the map, worked out`, { size: 17, fill: C.faint, letter: '0.05em' }));
    svg.append(text(inX, 594, `${terms.join(' + ')} = ${sum.toFixed(2)}`, { size: 22, mono: true, fill: C.text }));

    updateInfo(kernel, row, col);
  }

  function updateInfo(kernel, row, col) {
    let sum = 0;
    let products = 0;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        sum += PATCH[row + r][col + c] * kernel[r][c];
        if (kernel[r][c] !== 0) products += 1;
      }
    }
    info.innerHTML = '';
    for (const [label, value] of [
      ['cell', `${row + 1},${col + 1}`],
      ['sum', sum.toFixed(2)],
      ['products', String(products)],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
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
