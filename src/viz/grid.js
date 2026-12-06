import { vizFrame, controlsBar, group, text, rect, gridLines, C, clientToSvg } from './kit.js';
import { streetScene, OBJECTS, IMAGE } from './scene.js';
import { slider, readout } from '../ui/dom.js';

export default function grid(props = {}) {
  const { wrap, svg } = vizFrame();
  let s = props.s || 7;
  let hover = null;

  const info = readout([['cells', '—'], ['predictions', '—']]);

  function responsibleCells() {
    const cells = new Map();
    for (const obj of OBJECTS) {
      const cx = obj.box[0] + obj.box[2] / 2;
      const cy = obj.box[1] + obj.box[3] / 2;
      const col = Math.min(s - 1, Math.floor((cx / IMAGE.w) * s));
      const row = Math.min(s - 1, Math.floor((cy / IMAGE.h) * s));
      cells.set(`${row},${col}`, obj);
    }
    return cells;
  }

  function render() {
    const owners = responsibleCells();
    svg.innerHTML = '';
    svg.append(streetScene({ dim: 0.45 }));
    svg.append(
      group(
        {},
        rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { fill: 'var(--bg)', opacity: 0.25 }),
        gridLines(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, s, s, { stroke: C.text, opacity: 0.28 })
      )
    );

    const cw = IMAGE.w / s;
    const ch = IMAGE.h / s;
    for (const [key, obj] of owners) {
      const [row, col] = key.split(',').map(Number);
      svg.append(rect(IMAGE.x + col * cw, IMAGE.y + row * ch, cw, ch, { fill: obj.color, opacity: 0.22 }));
      svg.append(rect(IMAGE.x + col * cw, IMAGE.y + row * ch, cw, ch, { stroke: obj.color, sw: 2.5 }));
    }

    if (hover) {
      const { row, col } = hover;
      svg.append(rect(IMAGE.x + col * cw, IMAGE.y + row * ch, cw, ch, { stroke: C.text, sw: 3, dash: '6 4' }));
      const owner = owners.get(`${row},${col}`);
      svg.append(
        text(
          IMAGE.x + IMAGE.w / 2,
          IMAGE.y + IMAGE.h + 44,
          owner ? `cell (${row}, ${col}) is responsible for the ${owner.label}` : `cell (${row}, ${col}) predicts "no object"`,
          { size: 19, anchor: 'middle', fill: owner ? owner.color : C.faint }
        )
      );
    } else {
      svg.append(
        text(IMAGE.x + IMAGE.w / 2, IMAGE.y + IMAGE.h + 44, `${s} x ${s} cells, each one predicts boxes and classes`, {
          size: 19,
          anchor: 'middle',
          fill: C.faint,
        })
      );
    }

    const hit = rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { fill: 'transparent' });
    hit.style.cursor = 'crosshair';
    const update = (event) => {
      const p = clientToSvg(svg, event);
      const col = Math.floor((p.x - IMAGE.x) / cw);
      const row = Math.floor((p.y - IMAGE.y) / ch);
      if (col < 0 || row < 0 || col >= s || row >= s) return;
      if (hover && hover.row === row && hover.col === col) return;
      hover = { row, col };
      render();
    };
    hit.addEventListener('pointermove', update);
    hit.addEventListener('pointerdown', update);
    svg.append(hit);

    info.innerHTML = '';
    const a = document.createElement('span');
    a.innerHTML = `cells <b>${s * s}</b>`;
    const b = document.createElement('span');
    b.innerHTML = `per cell <b>2 boxes x (5 + 3 classes)</b>`;
    const c = document.createElement('span');
    c.innerHTML = `total <b>${s * s * 16}</b> numbers`;
    info.append(a, b, c);
  }

  const sSlider = slider({
    label: 'grid',
    min: 3,
    max: 16,
    step: 1,
    value: s,
    format: (v) => `${v}x${v}`,
    onInput: (v) => {
      s = v;
      hover = null;
      render();
    },
  });

  render();
  wrap.append(info, controlsBar(sSlider));
  return { el: wrap };
}
