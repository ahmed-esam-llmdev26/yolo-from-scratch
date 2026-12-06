import { h } from './dom.js';
import { lessons } from '../content/course.js';

export function renderAbout(main) {
  main.append(
    h(
      'div',
      { class: 'home' },
      h('p', { class: 'eyebrow' }, 'About this course'),
      h('h1', { class: 'hero-title' }, 'Why this exists'),
      h(
        'div',
        { class: 'prose' },
        h(
          'p',
          {},
          'Every YOLO tutorial explains the model from the top down: here is the architecture, here is the loss, now run this command. That works until something breaks, and then you cannot tell whether the problem is your labels, your anchors, your thresholds or your data.'
        ),
        h(
          'p',
          {},
          'This course goes the other way. It starts with one pixel and builds up: a grid, one box, one score, one loss term at a time. Every idea has a diagram you can poke at, because the fastest way to understand NMS is to watch a duplicate box get deleted.'
        ),
        h('h2', {}, 'How it is built'),
        h(
          'p',
          {},
          'Vanilla JavaScript modules and hand-written CSS on top of Vite, with every diagram drawn in SVG. No framework, no canvas, no 3D. The whole course is a few hundred kilobytes, which is why it opens instantly on a phone.'
        ),
        h(
          'p',
          {},
          'Each lesson is a data file: a list of steps with text, a visualization name and props. Adding a lesson means adding a file and one line to the course index. The router keeps every step addressable, so you can send someone a link to the exact step you mean.'
        ),
        h('h2', {}, 'Sources'),
        h(
          'ul',
          {},
          h('li', {}, h('a', { href: 'https://arxiv.org/abs/1506.02640', target: '_blank', rel: 'noreferrer' }, 'You Only Look Once: Unified, Real-Time Object Detection (Redmon et al., 2015)')),
          h('li', {}, h('a', { href: 'https://arxiv.org/abs/1612.08242', target: '_blank', rel: 'noreferrer' }, 'YOLO9000: Better, Faster, Stronger (2016)')),
          h('li', {}, h('a', { href: 'https://arxiv.org/abs/1804.02767', target: '_blank', rel: 'noreferrer' }, 'YOLOv3: An Incremental Improvement (2018)')),
          h('li', {}, h('a', { href: 'https://docs.ultralytics.com/', target: '_blank', rel: 'noreferrer' }, 'Ultralytics documentation (YOLOv5, v8, YOLO11, YOLO26)')),
          h('li', {}, h('a', { href: 'https://docs.ultralytics.com/models/yolo26/', target: '_blank', rel: 'noreferrer' }, 'Ultralytics YOLO26 model page')),
          h('li', {}, h('a', { href: 'https://cocodataset.org/#detection-eval', target: '_blank', rel: 'noreferrer' }, 'COCO detection evaluation (mAP definition)'))
        ),
        h('p', { class: 'muted' }, `${lessons.length} lessons, written to be read in order. Corrections are welcome.`)
      ),
      h('p', { class: 'home-footer' }, h('a', { href: '#/' }, '← Back to the course'))
    )
  );
  document.title = 'About · YOLO from Scratch';
}
