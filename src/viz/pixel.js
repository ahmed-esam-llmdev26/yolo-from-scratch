import { vizFrame, controlsBar, group, text, rect, C } from './kit.js';
import { segmented } from '../ui/dom.js';
import { readout } from '../ui/dom.js';

const N = 10;
const CELL = 42;
const ORIGIN = { x: 500 - (N * CELL) / 2, y: 300 - (N * CELL) / 2 };

function intensity(col, row) {
  const nx = (col + 0.5) / N - 0.5;
  const ny = (row + 0.5) / N - 0.5;
  const d = Math.sqrt(nx * nx + ny * ny);
  const ring = Math.max(0, 1 - Math.abs(d - 0.3) * 4.4);
  const falloff = Math.max(0, 1 - d * 1.5) * 0.35;
  return Math.min(1, ring + falloff);
}

function rgbFor(col, row) {
  const v = intensity(col, row);
  return [Math.round(v * 214), Math.round(v * 188), Math.round(v * 92)];
}

export default function pixel(props = {}) {
  const { wrap, svg } = vizFrame();
  let channel = props.channel || 'rgb';
  let showNumbers = Boolean(props.numbers);
  let selected = { col: 3, row: 3 };

  const info = readout([['pixel', '—'], ['R', '—'], ['G', '—'], ['B', '—']]);

  function render() {
    svg.innerHTML = '';
    svg.append(
      text(ORIGIN.x, ORIGIN.y - 26, 'what the model receives', { size: 17, fill: C.faint, letter: '0.08em' }),
      text(ORIGIN.x + N * CELL, ORIGIN.y - 26, `${N} x ${N} pixels`, { size: 17, fill: C.faint, anchor: 'end', mono: true })
    );

    for (let row = 0; row < N; row += 1) {
      for (let col = 0; col < N; col += 1) {
        const [r, g, b] = rgbFor(col, row);
        let fill;
        if (channel === 'r') fill = `rgb(${r},${Math.round(r * 0.25)},${Math.round(r * 0.25)})`;
        else if (channel === 'g') fill = `rgb(${Math.round(g * 0.25)},${g},${Math.round(g * 0.25)})`;
        else if (channel === 'b') fill = `rgb(${Math.round(b * 0.25)},${Math.round(b * 0.25)},${b})`;
        else if (channel === 'gray') {
          const v = Math.round((r + g + b) / 3);
          fill = `rgb(${v},${v},${v})`;
        } else fill = `rgb(${r},${g},${b})`;

        const cell = rect(ORIGIN.x + col * CELL, ORIGIN.y + row * CELL, CELL - 1, CELL - 1, { fill });
        cell.style.cursor = 'pointer';
        cell.addEventListener('click', () => select(col, row));
        cell.addEventListener('pointerenter', () => select(col, row));
        svg.append(cell);

        if (showNumbers) {
          const v = channel === 'r' ? r : channel === 'g' ? g : channel === 'b' ? b : Math.round((r + g + b) / 3);
          svg.append(
            text(ORIGIN.x + col * CELL + CELL / 2, ORIGIN.y + row * CELL + CELL / 2 + 4, String(v), {
              size: 11,
              anchor: 'middle',
              mono: true,
              fill: v > 110 ? '#10140c' : '#e8eef4',
            })
          );
        }
      }
    }

    svg.append(rect(ORIGIN.x + selected.col * CELL - 1, ORIGIN.y + selected.row * CELL - 1, CELL + 1, CELL + 1, { stroke: C.accent, sw: 2.5 }));
    svg.append(
      text(ORIGIN.x + N * CELL / 2, ORIGIN.y + N * CELL + 40, 'hover or tap a pixel', { size: 16, anchor: 'middle', fill: C.faint })
    );
  }

  function select(col, row) {
    selected = { col, row };
    const [r, g, b] = rgbFor(col, row);
    info.innerHTML = '';
    for (const [label, value, tone] of [
      [`(${row}, ${col})`, '', ''],
      ['R', r, ''],
      ['G', g, ''],
      ['B', b, ''],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
    const marker = svg.querySelector('rect[data-marker]');
    if (marker) marker.remove();
    const sel = rect(ORIGIN.x + col * CELL - 1, ORIGIN.y + row * CELL - 1, CELL + 1, CELL + 1, { stroke: C.accent, sw: 2.5 });
    sel.setAttribute('data-marker', '1');
    svg.append(sel);
  }

  const channelTabs = segmented({
    ariaLabel: 'Color channel',
    value: channel,
    options: [
      { value: 'rgb', label: 'RGB' },
      { value: 'r', label: 'R' },
      { value: 'g', label: 'G' },
      { value: 'b', label: 'B' },
      { value: 'gray', label: 'Gray' },
    ],
    onChange: (value) => {
      channel = value;
      render();
    },
  });

  const numBtn = document.createElement('button');
  numBtn.type = 'button';
  numBtn.className = 'nav-btn';
  numBtn.style.height = '30px';
  numBtn.style.fontSize = '12px';
  numBtn.textContent = 'Show values';
  numBtn.addEventListener('click', () => {
    showNumbers = !showNumbers;
    numBtn.textContent = showNumbers ? 'Hide values' : 'Show values';
    render();
  });

  render();
  wrap.append(info, controlsBar(channelTabs, numBtn));
  return { el: wrap };
}
