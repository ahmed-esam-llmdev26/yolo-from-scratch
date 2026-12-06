import { vizFrame, controlsBar, text, rect, bbox, group, C } from './kit.js';
import { streetScene, OBJECTS, IMAGE } from './scene.js';
import { readout } from '../ui/dom.js';

const WIN = 150;
const STEP = 46;

export default function sliding(props = {}) {
  const { wrap, svg } = vizFrame();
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
    svg.append(streetScene({ dim: 0.25 }));
    svg.append(rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { fill: 'var(--bg)', opacity: 0.15 }));

    const inWindow = OBJECTS.filter((o) => {
      const cx = IMAGE.x + o.box[0] + o.box[2] / 2;
      const cy = IMAGE.y + o.box[1] + o.box[3] / 2;
      return cx >= wx && cx <= wx + WIN && cy >= wy && cy <= wy + WIN;
    });

    svg.append(rect(wx, wy, WIN, WIN, { fill: C.accent, opacity: 0.12, stroke: C.accent, sw: 3 }));
    if (inWindow.length) {
      for (const o of inWindow) svg.append(bbox([IMAGE.x + o.box[0], IMAGE.y + o.box[1], o.box[2], o.box[3]], { color: o.color, label: o.label, conf: 0.93, sw: 2 }));
    }

    svg.append(
      text(IMAGE.x + IMAGE.w / 2, IMAGE.y + IMAGE.h + 44, playing ? 'sliding the classifier over the image...' : `${total} windows to classify, one network call each`, {
        size: 18,
        anchor: 'middle',
        fill: C.faint,
      })
    );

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
