import { vizFrame, controlsBar, text, rect, bbox, group, line, C, isPhone } from './kit.js';
import { streetScene, OBJECTS, IMAGE } from './scene.js';
import { readout } from '../ui/dom.js';

const WIN = 150;
const STEP = 46;

export default function sliding(props = {}) {
  const phone = isPhone();
  const { wrap, svg } = vizFrame(phone ? { w: 360, h: 262 } : { w: 1000, h: 520 });
  let pos = 0;
  let playing = false;
  let timer = null;
  let passes = 0;

  const cols = Math.floor((IMAGE.w - WIN) / STEP) + 1;
  const rows = Math.floor((IMAGE.h - WIN) / STEP) + 1;
  const total = cols * rows;

  const info = readout([['window', '—'], ['forward passes', '0']]);

  function render() {
    const col = pos % cols;
    const row = Math.floor(pos / cols) % rows;
    const wx = IMAGE.x + col * STEP;
    const wy = IMAGE.y + row * STEP;

    svg.innerHTML = '';

    const S = phone ? 0.34 : 0.62;
    const OX = phone ? 12 : 12;
    const OY = phone ? 30 : 52;
    const scene = group({ transform: `translate(${OX},${OY}) scale(${S})` });

    scene.append(streetScene({ dim: 0.22 }));
    scene.append(rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { fill: 'var(--bg)', opacity: 0.18 }));

    const inWindow = OBJECTS.filter((o) => {
      const cx = IMAGE.x + o.box[0] + o.box[2] / 2;
      const cy = IMAGE.y + o.box[1] + o.box[3] / 2;
      return cx >= wx && cx <= wx + WIN && cy >= wy && cy <= wy + WIN;
    });

    // the crop the classifier is about to see
    scene.append(rect(wx, wy, WIN, WIN, { fill: C.accent, opacity: 0.16 }));
    scene.append(rect(wx, wy, WIN, WIN, { stroke: C.accent, sw: 5 / S }));
    // crosshair so the window reads as a lens
    scene.append(line(wx + WIN / 2, wy + WIN / 2 - 12 / S, wx + WIN / 2, wy + WIN / 2 + 12 / S, { stroke: C.accent, sw: 2.5 / S }));
    scene.append(line(wx + WIN / 2 - 12 / S, wy + WIN / 2, wx + WIN / 2 + 12 / S, wy + WIN / 2, { stroke: C.accent, sw: 2.5 / S }));

    for (const o of inWindow) {
      scene.append(bbox([IMAGE.x + o.box[0], IMAGE.y + o.box[1], o.box[2], o.box[3]], { color: o.color, label: o.label, conf: 0.93, sw: 2.5 / S }));
    }

    svg.append(scene);

    if (phone) {
      svg.append(text(12, 18, 'ONE WINDOW AT A TIME', { size: 10, fill: C.faint, letter: '0.1em' }));
      const barW = 336;
      const done = (pos + 1) / total;
      svg.append(rect(12, 222, barW, 8, { fill: 'var(--line)', rx: 4 }));
      svg.append(rect(12, 222, Math.max(4, barW * done), 8, { fill: C.accent, rx: 4 }));
      svg.append(text(12, 252, `${pos + 1} of ${total} windows`, { size: 12, fill: C.text, mono: true }));
      svg.append(text(348, 252, `${passes} calls`, { size: 12, fill: C.dim, mono: true, anchor: 'end' }));
    } else {
      // right: every window is its own forward pass
      svg.append(text(608, 44, 'EVERY WINDOW IS ONE FORWARD PASS', { size: 16, fill: C.faint, letter: '0.1em' }));
      svg.append(text(608, 126, String(total), { size: 60, mono: true, weight: 600, fill: C.text }));
      svg.append(text(608 + String(total).length * 36 + 12, 126, 'network calls', { size: 18, fill: C.dim }));

      const cell = 17;
      const gap = 5;
      const gx = 608;
      const gy = 168;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          const seen = i <= pos;
          const active = i === pos;
          svg.append(
            rect(gx + c * (cell + gap), gy + r * (cell + gap), cell, cell, {
              fill: active ? C.accent : seen ? 'var(--accent-dim)' : 'var(--line)',
              stroke: active ? C.accent : 'none',
              rx: 3,
            })
          );
        }
      }
      svg.append(
        text(gx, gy + rows * (cell + gap) + 26, `window ${col + 1}, ${row + 1} sits at ${Math.round((wx - IMAGE.x) / IMAGE.w * 100)}% across`, {
          size: 16,
          fill: C.faint,
        })
      );
      svg.append(text(12, 30, 'THE CLASSIFIER CROP', { size: 16, fill: C.faint, letter: '0.1em' }));
    }

    info.innerHTML = '';
    for (const [label, value] of [
      ['window', `${col + 1}, ${row + 1}`],
      ['forward passes', String(passes)],
      ['windows', String(total)],
    ]) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
  }

  function tick() {
    pos = (pos + 1) % total;
    passes += 1;
    render();
  }

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'nav-btn next';
  playBtn.style.height = '30px';
  playBtn.style.fontSize = '12px';
  playBtn.textContent = 'Slide';
  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Slide';
    if (playing) {
      timer = setInterval(tick, 90);
    } else {
      clearInterval(timer);
      timer = null;
    }
  });

  const stepBtn = document.createElement('button');
  stepBtn.type = 'button';
  stepBtn.className = 'nav-btn';
  stepBtn.style.height = '30px';
  stepBtn.style.fontSize = '12px';
  stepBtn.textContent = 'One window';
  stepBtn.addEventListener('click', tick);

  render();
  wrap.append(info, controlsBar(playBtn, stepBtn));
  return {
    el: wrap,
    destroy() {
      if (timer) clearInterval(timer);
    },
  };
}
