import { h } from './dom.js';
import { lessons, phases, totalMinutes, labCount } from '../content/course.js';
import { progress } from './store.js';
import { heroArt } from './hero-art.js';

function lessonRow(lesson, done) {
  return h(
    'li',
    {},
    h(
      'a',
      { class: `lesson-row${done ? ' is-done' : ''}`, href: `#/lesson/${lesson.number}/1` },
      h('span', { class: 'n' }, String(lesson.number).padStart(2, '0')),
      h('span', { class: 't' }, lesson.title, h('small', {}, lesson.summary)),
      h('span', { class: 'mins' }, `${lesson.minutes} min`),
      h('span', { class: 'lesson-arrow', 'aria-hidden': 'true' }, '→')
    )
  );
}

export function renderHome(main) {
  const done = progress.completedCount();
  const last = progress.last();

  const hero = h(
    'section',
    { class: 'home-hero' },
    h(
      'div',
      { class: 'hero hero-copy' },
      h('p', { class: 'eyebrow' }, `${lessons.length} lessons · ${labCount()} labs · interactive`),
      h('h1', {}, 'See how ', h('span', { class: 'hl' }, 'YOLO'), ' actually sees.'),
      h(
        'p',
        { class: 'lede' },
        'Object detection in one forward pass, explained from first principles. Start with a single pixel, end with a model you trained yourself, and play with every idea in between: grids, anchors, IoU, NMS, losses, mAP.'
      ),
      h(
        'div',
        { class: 'hero-actions' },
        h(
          'a',
          { class: 'btn btn-primary', href: last ? `#/lesson/${last.lesson}/${last.step + 1}` : '#/lesson/1/1' },
          last ? 'Continue' : 'Start lesson 1'
        ),
        h('a', { class: 'btn', href: '#/lesson/6/1' }, 'Jump to NMS')
      )
    ),
    h(
      'figure',
      { class: 'hero-art-frame' },
      heroArt(),
      h('figcaption', {}, 'one image in · 8 × 8 grid · three detections out')
    )
  );

  const stats = h(
    'section',
    { class: 'stat-row' },
    h('div', { class: 'stat is-accent' }, h('b', {}, String(lessons.length)), h('span', {}, 'lessons')),
    h('div', { class: 'stat' }, h('b', {}, String(labCount())), h('span', {}, 'labs')),
    h('div', { class: 'stat' }, h('b', {}, String(totalMinutes())), h('span', {}, 'minutes')),
    h('div', { class: 'stat' }, h('b', {}, String(done)), h('span', {}, 'finished'))
  );

  const head = h(
    'div',
    { class: 'section-head' },
    h('h2', {}, 'The course'),
    h('p', {}, `${phases.length} chapters, in order`)
  );

  const chapters = h('div', { class: 'chapters' });
  for (const phase of phases) {
    const inPhase = lessons.filter((lesson) => lesson.phase === phase.id);
    const doneInPhase = inPhase.filter((lesson) => progress.lessonDone(lesson.number, lesson.steps.length)).length;
    const pct = inPhase.length ? Math.round((doneInPhase / inPhase.length) * 100) : 0;

    const list = h('ul', { class: 'lesson-list' });
    for (const lesson of inPhase) {
      list.append(lessonRow(lesson, progress.lessonDone(lesson.number, lesson.steps.length)));
    }

    chapters.append(
      h(
        'section',
        { class: 'chapter' },
        h(
          'div',
          { class: 'chapter-head' },
          h('p', { class: 'chapter-num' }, `CHAPTER ${String(phase.id).padStart(2, '0')}`),
          h('h3', { class: 'chapter-title' }, phase.name),
          h('p', { class: 'chapter-blurb' }, phase.blurb),
          h('div', { class: 'chapter-meter' }, h('i', { style: `width:${pct}%` }))
        ),
        list
      )
    );
  }

  const footer = h(
    'footer',
    { class: 'home-footer' },
    h('span', {}, 'Built with plain JavaScript, hand-written CSS and SVG. No framework, no tracking.'),
    h('a', { href: '#/about' }, 'How it is built →')
  );

  main.append(h('div', { class: 'home' }, hero, stats, head, chapters, footer));
  document.title = 'YOLO from Scratch — an interactive course';
}
