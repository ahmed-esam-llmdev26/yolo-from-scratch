import { vizFrame, controlsBar, text, rect, C, isPhone } from './kit.js';
import { segmented } from '../ui/dom.js';
import { readout } from '../ui/dom.js';

/* The street from the rest of the course, drawn at 12 x 10 pixels. Same scene
   the other lessons show, only coarse enough to count by hand. */
const ART = [
  'sssbbsssssss',
  'ssbbbsssttss',
  'sbbbbsssstts',
  'sbbbbsppstts',
  'gggggggggggg',
  'rrrrrrrrrrrr',
  'rrrrrrrrrrrr',
  'rccccrrrrrrr',
  'rccccrrrrrrr',
  'rrrrrrrrrrrr',
];

const PALETTE = {
  s: [38, 56, 74], // sky
  b: [58, 80, 100], // building
  g: [82, 96, 112], // pavement
  r: [46, 58, 70], // road
  c: [79, 195, 247], // car
  p: [183, 227, 75], // person
  t: [58, 132, 88], // tree
};

const COLS = ART[0].length;
const ROWS = ART.length;

function rgbAt(col, row) {
  return PALETTE[ART[row]?.[col] || 's'];
}

function luma([r, g, b]) {
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

function channelColor(rgb, channel) {
  const [r, g, b] = rgb;
  if (channel === 'r') return `rgb(${r},0,0)`;
  if (channel === 'g') return `rgb(0,${g},0)`;
  if (channel === 'b') return `rgb(0,0,${b})`;
  if (channel === 'gray') {
    const v = luma(rgb);
    return `rgb(${v},${v},${v})`;
  }
  return `rgb(${r},${g},${b})`;
}

export default function pixel(props = {}) {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 300 } : {});
  let channel = props.channel || 'rgb';
  let showNumbers = Boolean(props.numbers);
  let selected = { col: 4, row: 7 };

  const info = readout([['pixel', '—'], ['R', '—'], ['G', '—'], ['B', '—']]);

  function drawGrid(gx, gy, cell, numberSize) {
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const rgb = rgbAt(col, row);
        const el = rect(gx + col * cell, gy + row * cell, cell - 1, cell - 1, { fill: channelColor(rgb, channel) });
        el.style.cursor = 'pointer';
        el.addEventListener('click', () => select(col, row));
        el.addEventListener('pointerenter', () => select(col, row));
        svg.append(el);
        if (showNumbers) {
          const v = channel === 'r' ? rgb[0] : channel === 'g' ? rgb[1] : channel === 'b' ? rgb[2] : luma(rgb);
          svg.append(
            text(gx + col * cell + cell / 2, gy + row * cell + cell / 2 + numberSize * 0.36, String(v), {
              size: numberSize,
              anchor: 'middle',
              mono: true,
              fill: v > 110 ? '#0e1310' : '#dfe7ee',
            })
          );
        }
      }
    }
    svg.append(
      rect(gx + selected.col * cell - 2, gy + selected.row * cell - 2, cell + 3, cell + 3, { stroke: C.accent, sw: phone ? 2 : 3, rx: 2 })
    );
  }

  function render() {
    svg.innerHTML = '';
    if (phone) {
      // the plate is short on a phone, and the readout under it already shows
      // the numbers, so the drawing is the grid and nothing else
      drawGrid(24, 20, 26, 12);
      return;
    }

    const gx = 40;
    const gy = 150;
    const cell = 40;
    svg.append(
      text(gx, gy - 44, 'THE IMAGE, AS THE NETWORK SEES IT', { size: 16, fill: C.faint, letter: '0.1em' }),
      text(gx, gy - 16, '12 x 10 pixels, three numbers each', { size: 21, fill: C.text, weight: 600 })
    );
    drawGrid(gx, gy, cell, 14);

    // channel strips
    const sx = 580;
    svg.append(text(sx, gy - 44, 'THE SAME GRID, ONE CHANNEL AT A TIME', { size: 16, fill: C.faint, letter: '0.1em' }));
    const strips = [
      ['r', 'red', 'R'],
      ['g', 'green', 'G'],
      ['b', 'blue', 'B'],
    ];
    const stripCell = 13;
    strips.forEach(([key, name, letter], i) => {
      const y = gy + i * 148;
      svg.append(text(sx, y + 12, `${letter}  ${name}`, { size: 15, fill: C.dim, mono: true }));
      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          const v = rgbAt(col, row)[key === 'r' ? 0 : key === 'g' ? 1 : 2];
          svg.append(rect(sx + 96 + col * stripCell, y + row * stripCell, stripCell - 1, stripCell - 1, { fill: `rgb(${v},${v},${v})` }));
        }
      }
      svg.append(
        rect(sx + 96 + selected.col * stripCell - 2, y + selected.row * stripCell - 2, stripCell + 3, stripCell + 3, { stroke: C.accent, sw: 1.6 })
      );
    });

    // the three numbers
    const nx = sx + 96 + COLS * stripCell + 34;
    const rgb = rgbAt(selected.col, selected.row);
    svg.append(text(nx, gy + 12, `pixel (${selected.col}, ${selected.row})`, { size: 15, fill: C.dim, mono: true }));
    svg.append(rect(nx, gy + 26, 84, 84, { fill: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`, stroke: C.line, rx: 8 }));
    ['R', 'G', 'B'].forEach((label, i) => {
      const y = gy + 150 + i * 62;
      svg.append(text(nx, y + 22, label, { size: 17, fill: C.faint, mono: true }));
      svg.append(text(nx + 34, y + 26, String(rgb[i]), { size: 30, mono: true, weight: 600, fill: C.text }));
    });

    svg.append(
      text(gx, 592, 'this lesson-sized grid is 120 numbers. a 920 x 560 photo is 1,545,600.', { size: 18, fill: C.faint })
    );
  }

  function select(col, row) {
    selected = { col, row };
    const rgb = rgbAt(col, row);
    info.innerHTML = '';
    for (const [label, value] of [
      [`(${col}, ${row})`, ''],
      ['R', rgb[0]],
      ['G', rgb[1]],
      ['B', rgb[2]],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
    render();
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
  numBtn.textContent = showNumbers ? 'Hide values' : 'Show values';
  numBtn.addEventListener('click', () => {
    showNumbers = !showNumbers;
    numBtn.textContent = showNumbers ? 'Hide values' : 'Show values';
    render();
  });

  select(selected.col, selected.row);
  wrap.append(info, controlsBar(channelTabs, numBtn));
  return { el: wrap };
}
