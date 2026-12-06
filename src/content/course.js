import l01 from './lessons/l01-what-is-detection.js';
import l02 from './lessons/l02-pixels-and-convolutions.js';
import l03 from './lessons/l03-one-pass.js';
import l04 from './lessons/l04-the-grid-divide-and-conquer.js';
import l05 from './lessons/l05-anatomy-of-a-prediction.js';
import l06 from './lessons/l06-iou-and-nms.js';
import l07 from './lessons/l07-anchors-and-multiple-scales.js';
import l08 from './lessons/l08-the-loss-how-yolo-learns.js';
import l09 from './lessons/l09-training-in-practice.js';
import l10 from './lessons/l10-precision-recall-and-map.js';
import l11 from './lessons/l11-the-yolo-family-tree.js';
import l12 from './lessons/l12-train-your-own-detector.js';
import l13 from './lessons/l13-build-a-mini-yolo-in-pytorch.js';

export const lessons = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11, l12, l13];

export const phases = [
  {
    id: 1,
    name: 'Foundations',
    blurb: 'What a detector is, what it sees, and why it is built this way.',
  },
  {
    id: 2,
    name: 'YOLO core',
    blurb: 'The grid, the prediction vector, duplicate removal, anchors and scales.',
  },
  {
    id: 3,
    name: 'Learning & measuring',
    blurb: 'The loss, the training loop, and the metrics that decide if it works.',
  },
  {
    id: 4,
    name: 'Modern & hands-on',
    blurb: 'From v1 to YOLO26, training on your own data, and building one yourself.',
  },
];

export function totalMinutes() {
  return lessons.reduce((sum, lesson) => sum + (lesson.minutes || 0), 0);
}

export function labCount() {
  const kinds = new Set();
  for (const lesson of lessons) {
    for (const step of lesson.steps) if (step.viz) kinds.add(step.viz);
  }
  return kinds.size;
}

export function getLesson(number) {
  return lessons.find((lesson) => lesson.number === number) || null;
}
