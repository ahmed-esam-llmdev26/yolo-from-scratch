import { h, clear } from './dom.js';
import { lessons } from '../content/course.js';
import { progress } from './store.js';
import { createViz } from '../viz/index.js';
import { codeBlock } from './codeblock.js';

export class LessonView {
  constructor(main, lesson, stepIndex, onNavigate) {
    this.main = main;
    this.lesson = lesson;
    this.stepIndex = stepIndex;
    this.onNavigate = onNavigate;
    this.currentViz = null;

    this.stageFrame = h('div', { class: 'stage-frame' });
    this.caption = h('div', { class: 'stage-caption' });
    this.panelScroll = h('div', { class: 'panel-scroll', id: 'step-panel' });
    this.prevBtn = h('button', { class: 'nav-btn', type: 'button', onclick: () => this.go(-1) }, '← Back');
    this.nextBtn = h('button', { class: 'nav-btn next', type: 'button', onclick: () => this.go(1) }, 'Next →');
    this.dots = h('div', { class: 'stepdots' });
    this.navInfo = h('div', { class: 'stepnav-info' });

    this.outline = this.buildOutline();
    this.scrim = h('div', {
      class: 'scrim',
      onclick: () => this.outline.classList.remove('is-open') || this.scrim.classList.remove('is-open'),
    });

    this.shell = h(
      'div',
      { class: 'lesson-shell' },
      this.outline,
      this.scrim,
      h('section', { class: 'stage', 'aria-label': 'Visualization' }, this.stageFrame, this.caption),
      h(
        'section',
        { class: 'panel' },
        this.panelScroll,
        h('nav', { class: 'stepnav', 'aria-label': 'Lesson navigation' }, this.navInfo, this.prevBtn, this.nextBtn)
      )
    );

    this.onOutlineToggle = () => {
      this.outline.classList.toggle('is-open');
      this.scrim.classList.toggle('is-open');
    };
    window.addEventListener('toggle-outline', this.onOutlineToggle);

    this.onKey = (event) => this.handleKey(event);
    window.addEventListener('keydown', this.onKey);

    main.append(this.shell);
    this.setStep(stepIndex, { scroll: false });
  }

  destroy() {
    window.removeEventListener('toggle-outline', this.onOutlineToggle);
    window.removeEventListener('keydown', this.onKey);
    if (this.currentViz?.destroy) this.currentViz.destroy();
    this.main.innerHTML = '';
  }

  handleKey(event) {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      this.go(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.go(-1);
    }
  }

  buildOutline() {
    const aside = h('aside', { class: 'outline', id: 'course-outline' });
    aside.append(
      h('div', { class: 'outline-head' }, h('span', {}, 'Contents'), h('span', {}, `${lessons.length} lessons`))
    );
    const phases = [
      [1, 'Foundations'],
      [2, 'YOLO core'],
      [3, 'Learning & measuring'],
      [4, 'Modern & hands-on'],
    ];
    for (const [id, name] of phases) {
      aside.append(h('div', { class: 'outline-phase' }, name));
      const list = h('ul', { class: 'outline-list' });
      for (const lesson of lessons.filter((l) => l.phase === id)) {
        const done = progress.lessonDone(lesson.number, lesson.steps.length);
        const current = lesson.number === this.lesson.number;
        list.append(
          h(
            'li',
            {},
            h(
              'a',
              {
                class: `outline-item${current ? ' is-current' : ''}${done ? ' is-done' : ''}`,
                href: `#/lesson/${lesson.number}/1`,
                onclick: () => {
                  this.outline.classList.remove('is-open');
                  this.scrim.classList.remove('is-open');
                },
              },
              h('span', { class: 'num' }, done ? '' : String(lesson.number).padStart(2, '0')),
              h('span', {}, lesson.title)
            )
          )
        );
      }
      aside.append(list);
    }
    return aside;
  }

  setStep(index, { scroll = true } = {}) {
    const step = this.lesson.steps[index];
    if (!step) return;
    const previous = this.stepIndex;
    const direction = index >= previous ? 'next' : 'prev';
    this.stepIndex = index;
    progress.completeStep(this.lesson.number, index);

    // stage
    if (this.currentViz?.destroy) this.currentViz.destroy();
    clear(this.stageFrame);
    this.currentViz = null;
    try {
      this.currentViz = createViz(step.viz, step.props || {});
      this.stageFrame.append(this.currentViz.el);
    } catch (error) {
      console.error('viz failed', error);
      this.stageFrame.append(
        h('p', { class: 'stage-error' }, 'This visualization could not load. The text still explains the idea.')
      );
    }
    this.caption.textContent = step.caption || '';

    // panel
    clear(this.panelScroll);
    this.panelScroll.append(
      h(
        'div',
        { class: 'step-tags' },
        h('span', { class: 'tag' }, `Lesson ${String(this.lesson.number).padStart(2, '0')}`),
        h('span', { class: 'tag is-quiet' }, `Step ${index + 1} / ${this.lesson.steps.length}`),
        h('span', { class: `tag is-type ${step.viz ? 'is-lab' : ''}` }, step.viz ? 'Lab' : 'Concept')
      ),
      h('h1', { class: 'step-title' }, step.title),
      h('div', { class: 'step-body', html: step.body })
    );
    if (step.try) {
      this.panelScroll.append(
        h('div', { class: 'callout' }, h('span', { class: 'callout-label' }, 'Try it'), step.try)
      );
    }
    if (step.warn) {
      this.panelScroll.append(
        h(
          'div',
          { class: 'callout is-warn' },
          h('span', { class: 'callout-label' }, step.warn.label || 'What breaks'),
          h('div', { class: 'callout-body', html: step.warn.body })
        )
      );
    }
    if (step.worked) {
      this.panelScroll.append(
        h(
          'div',
          { class: 'worked' },
          h('span', { class: 'worked-label' }, step.worked.title || 'The numbers'),
          h('pre', { class: 'worked-body' }, step.worked.lines.join('\n'))
        )
      );
    }
    if (step.exercise) {
      const answer = h('div', { class: 'exercise-answer', html: step.exercise.a });
      const toggle = h(
        'button',
        {
          class: 'exercise-toggle',
          type: 'button',
          onclick: () => {
            const open = answer.classList.toggle('is-open');
            toggle.textContent = open ? 'Hide answer' : 'Show answer';
          },
        },
        'Show answer'
      );
      this.panelScroll.append(
        h(
          'div',
          { class: 'exercise' },
          h('span', { class: 'worked-label' }, 'Check yourself'),
          h('div', { class: 'exercise-q', html: step.exercise.q }),
          toggle,
          answer
        )
      );
    }
    if (step.code) {
      this.panelScroll.append(codeBlock(step.code));
    }

    // nav
    clear(this.dots);
    this.lesson.steps.forEach((_, i) => {
      const cls = i === index ? 'stepdot is-current' : i < index ? 'stepdot is-done' : 'stepdot';
      this.dots.append(h('span', { class: cls }));
    });
    this.navInfo.innerHTML = '';
    this.navInfo.append(h('span', {}, `Step ${index + 1} of ${this.lesson.steps.length}`), this.dots);
    this.prevBtn.disabled = this.lesson.number === 1 && index === 0;
    const atEnd = index === this.lesson.steps.length - 1;
    const nextLesson = lessons.find((l) => l.number === this.lesson.number + 1);
    this.nextBtn.textContent = atEnd ? (nextLesson ? 'Next lesson →' : 'Finish ✓') : 'Next →';

    if (scroll) {
      this.panelScroll.scrollTop = 0;
    }

    // directional entrance: the eye follows the direction of travel
    for (const [el, cls] of [
      [this.stageFrame, `enter-${direction}`],
      [this.panelScroll, `enter-${direction}`],
    ]) {
      el.classList.remove('enter-next', 'enter-prev');
      void el.offsetWidth;
      el.classList.add(cls);
    }
    document.title = `${step.title} · YOLO from Scratch`;
  }

  go(delta) {
    const next = this.stepIndex + delta;
    if (next >= 0 && next < this.lesson.steps.length) {
      this.onNavigate(this.lesson.number, next + 1, { replace: true });
      this.setStep(next);
      return;
    }
    if (delta > 0) {
      progress.completeLesson(this.lesson.number, this.lesson.steps.length);
      const nextLesson = lessons.find((l) => l.number === this.lesson.number + 1);
      if (nextLesson) this.onNavigate(nextLesson.number, 1);
      else this.onNavigate(0, 0);
    } else {
      const prevLesson = lessons.find((l) => l.number === this.lesson.number - 1);
      if (prevLesson) this.onNavigate(prevLesson.number, prevLesson.steps.length);
    }
  }
}
