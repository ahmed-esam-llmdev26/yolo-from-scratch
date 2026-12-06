import { vizFrame, controlsBar, text, rect, bbox, iou, C, group } from './kit.js';
import { streetScene, IMAGE } from './scene.js';
import { slider, readout } from '../ui/dom.js';

const DETECTIONS = [
  { cls: 'car', score: 0.94, box: [112, 396, 326, 144] },
  { cls: 'person', score: 0.91, box: [596, 160, 98, 190] },
  { cls: 'car', score: 0.88, box: [140, 402, 300, 136] },
  { cls: 'dog', score: 0.83, box: [750, 270, 120, 80] },
  { cls: 'car', score: 0.79, box: [96, 388, 352, 158] },
  { cls: 'person', score: 0.74, box: [610, 178, 100, 170] },
  { cls: 'dog', score: 0.61, box: [770, 292, 110, 62] },
];

const COLORS = { car: C.cyan, person: C.accent, dog: C.amber };

export default function nms(props = {}) {
  const { wrap, svg } = vizFrame();
  let threshold = props.threshold ?? 0.5;
  let state = null;

  const info = readout([['kept', '0'], ['suppressed', '0'], ['step', 'ready']]);

  function reset() {
    state = {
      queue: [...DETECTIONS].map((d, i) => ({ ...d, index: i })).sort((x, y) => y.score - x.score),
      kept: [],
      suppressed: [],
      current: null,
      log: 'sorted by confidence. highest score goes first.',
      done: false,
    };
    render();
  }

  function step() {
    if (!state || state.done) return;
    if (!state.queue.length) {
      state.done = true;
      state.current = null;
      state.log = `done. ${state.kept.length} boxes left, one per object.`;
      render();
      return;
    }
    const pick = state.queue.shift();
    state.kept.push(pick);
    state.current = pick;
    const killed = [];
    state.queue = state.queue.filter((candidate) => {
      if (candidate.cls !== pick.cls) return true;
      const overlap = iou(pick.box, candidate.box);
      if (overlap > threshold) {
        state.suppressed.push({ ...candidate, overlap });
        killed.push(overlap);
        return false;
      }
      return true;
    });
    state.log = killed.length
      ? `keep ${pick.cls} ${pick.score.toFixed(2)}; suppress ${killed.length} duplicate${killed.length > 1 ? 's' : ''} (IoU ${killed.map((k) => k.toFixed(2)).join(', ')})`
      : `keep ${pick.cls} ${pick.score.toFixed(2)}; nothing to suppress`;
    state.lastPick = pick.index;
    state.lastKilled = new Set(state.suppressed.slice(-killed.length).map((k) => k.index));
    render();
  }

  function render() {
    svg.innerHTML = '';
    svg.append(streetScene({ dim: 0.4 }));

    // Labels are placed on the first free slot around their box, so a phone
    // never shows two confidence chips stacked on top of each other.
    const placed = [];
    const hits = (r) => placed.some((p) => r.x < p.x + p.w && r.x + r.w > p.x && r.y < p.y + p.h && r.y + r.h > p.y);
    const chipWidth = (str) => str.length * 18 * 0.58 + 14;
    const placeChip = (box, str) => {
      const w = chipWidth(str);
      const candidates = [
        { x: box[0], y: box[1] - 27 },
        { x: box[0], y: box[1] + box[3] + 5 },
        { x: box[0], y: box[1] - 54 },
        { x: box[0] + box[2] - w, y: box[1] - 27 },
        { x: box[0] + box[2] - w, y: box[1] + box[3] + 5 },
      ];
      for (const c of candidates) {
        const r = { x: c.x, y: c.y, w, h: 24 };
        if (!hits(r)) {
          placed.push(r);
          return r;
        }
      }
      return null;
    };
    const drawChip = (r, str, color) =>
      group({}, rect(r.x, r.y, r.w, 24, { fill: color, rx: 4, opacity: 0.94 }), text(r.x + 7, r.y + 17.5, str, { size: 18, fill: 'var(--bg)', weight: 600, mono: true }));

    const statusOf = (index) => {
      if (!state) return 'pending';
      if (state.current && state.current.index === index) return 'current';
      if (state.kept.some((k) => k.index === index)) return 'kept';
      if (state.suppressed.some((k) => k.index === index)) return 'suppressed';
      return 'pending';
    };

    for (const detection of DETECTIONS) {
      const status = statusOf(detection.index);
      const [x, y, w, h] = detection.box;
      const box = [IMAGE.x + x, IMAGE.y + y, w, h];
      const color = COLORS[detection.cls];
      const motion = [];
      if (state && state.lastPick === detection.index) motion.push('is-picked');
      if (state && state.lastKilled && state.lastKilled.has(detection.index)) motion.push('is-killed');
      const wrapGroup = (node) => {
        const g = group({ class: ['nms-item', ...motion].join(' ') });
        g.append(node);
        svg.append(g);
      };
      if (status === 'suppressed') {
        wrapGroup(bbox(box, { color: C.red, dash: '8 6', opacity: 0.45, sw: 2 }));
        wrapGroup(
          text(box[0] + box[2] / 2, box[1] + box[3] / 2 + 8, '✕', { size: 34, anchor: 'middle', fill: C.red, opacity: 0.8 })
        );
      } else if (status === 'kept' || status === 'current') {
        wrapGroup(bbox(box, { color: status === 'current' ? C.text : color, sw: status === 'current' ? 4 : 3 }));
        const str = `${detection.cls} ${detection.score.toFixed(2)}`;
        const slot = placeChip(box, str);
        if (slot) wrapGroup(drawChip(slot, str, status === 'current' ? C.text : color));
      } else {
        wrapGroup(bbox(box, { color: C.faint, opacity: 0.45, sw: 1.5 }));
        const str = detection.score.toFixed(2);
        const slot = placeChip([box[0] + box[2] - chipWidth(str), box[1] - 27, 0, 0], str);
        if (slot) wrapGroup(text(slot.x + 2, slot.y + 18, str, { size: 15, mono: true, fill: C.faint }));
      }
    }

    svg.append(
      text(IMAGE.x + IMAGE.w / 2, IMAGE.y + IMAGE.h + 46, state ? state.log : '', {
        size: 18,
        anchor: 'middle',
        fill: C.faint,
      })
    );

    info.innerHTML = '';
    const items = [
      ['kept', String(state ? state.kept.length : 0)],
      ['suppressed', String(state ? state.suppressed.length : 0)],
      ['threshold', threshold.toFixed(2)],
    ];
    for (const [label, value] of items) {
      const span = document.createElement('span');
      span.innerHTML = `${label} <b>${value}</b>`;
      info.append(span);
    }
  }

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'nav-btn next';
  nextBtn.style.height = '30px';
  nextBtn.style.fontSize = '12px';
  nextBtn.textContent = 'Next step';
  nextBtn.addEventListener('click', step);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'nav-btn';
  resetBtn.style.height = '30px';
  resetBtn.style.fontSize = '12px';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', reset);

  const tSlider = slider({
    label: 'IoU threshold',
    min: 0.1,
    max: 0.9,
    step: 0.05,
    value: threshold,
    onInput: (v) => {
      threshold = v;
      reset();
    },
  });

  reset();
  wrap.append(info, controlsBar(tSlider, nextBtn, resetBtn));
  return { el: wrap };
}
