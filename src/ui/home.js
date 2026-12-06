import { h } from './dom.js';
import { lessons, phases, totalMinutes, labCount } from '../content/course.js';
import { progress } from './store.js';

export function renderHome(main) {
  const done = progress.completedCount();
  const hero = h(
    'section',
    { class: 'hero' },
    h('p', { class: 'eyebrow' }, `${lessons.length} lessons · ${totalMinutes()} min · interactive`),
    h('h1', {}, 'See how ', h('span', { class: 'hl' }, 'YOLO'), ' actually sees.'),
    h(
      'p',
      { class: 'lede' },
      'Object detection in one forward pass, explained from first principles. Start with a pixel, end with a model you trained yourself, and play with every idea in between: grids, anchors, IoU, NMS, losses, mAP.'
    ),
    h(
      'div',
      { class: 'hero-actions' },
      h('a', { class: 'btn btn-primary', href: '#/lesson/1/1' }, done > 0 ? 'Continue course' : 'Start lesson 1'),
      h('a', { class: 'btn', href: '#/lesson/6/1' }, 'Jump to NMS')
    ),
    h(
      'div',
      { class: 'hero-stats' },
      h('span', {}, h('b', {}, String(lessons.length)), ' lessons'),
      h('span', {}, h('b', {}, String(labCount())), ' interactive labs'),
      h('span', {}, h('b', {}, String(done)), ' finished'),
      h('span', {}, 'No math degree required, only curiosity')
    )
  );

  const grid = h('div', { class: 'phase-grid' });
  for (const phase of phases) {
    const list = h('ul', { class: 'phase-lessons' });
    for (const lesson of lessons.filter((l) => l.phase === phase.id)) {
      list.append(
        h(
          'li',
          {},
          h(
            'a',
            { href: `#/lesson/${lesson.number}/1` },
            h('span', { class: 'n' }, String(lesson.number).padStart(2, '0')),
            h('span', {}, lesson.title)
          )
        )
      );
    }
    grid.append(
      h(
        'article',
        { class: 'phase-card' },
        h('span', { class: 'phase-num' }, `PHASE ${phase.id}`),
        h('h3', {}, phase.name),
        h('p', {}, phase.blurb),
        list
      )
    );
  }

  main.append(
    h('div', { class: 'home' }, hero, h('h2', { class: 'section-title' }, 'The course'), grid, footer())
  );
}

function footer() {
  return h(
    'footer',
    { class: 'home-footer' },
    h('span', {}, 'Built with vanilla JavaScript and SVG. No frameworks, no tracking, no login.'),
    h(
      'span',
      {},
      h('a', { href: 'https://arxiv.org/abs/1506.02640', target: '_blank', rel: 'noreferrer' }, 'YOLO paper'),
      ' · ',
      h('a', { href: 'https://docs.ultralytics.com/', target: '_blank', rel: 'noreferrer' }, 'Ultralytics docs'),
      ' · ',
      h('a', { href: 'https://cocodataset.org/', target: '_blank', rel: 'noreferrer' }, 'COCO')
    )
  );
}
