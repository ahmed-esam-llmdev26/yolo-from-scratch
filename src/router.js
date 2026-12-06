import { renderHome } from './ui/home.js';
import { LessonView } from './ui/lesson.js';
import { lessons } from './content/course.js';

export function startRouter(main, topbar) {
  let view = null;
  let currentKey = '';

  const navigate = (lessonNumber, stepNumber = 1, { replace = false } = {}) => {
    const hash = lessonNumber ? `#/lesson/${lessonNumber}/${stepNumber}` : '#/';
    if (replace) history.replaceState(null, '', hash);
    else location.hash = hash;
    route();
  };

  function route() {
    const raw = location.hash.replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);

    if (parts[0] === 'lesson') {
      const lessonNumber = Number(parts[1]);
      const stepNumber = Math.max(1, Number(parts[2]) || 1);
      const lesson = lessons.find((l) => l.number === lessonNumber) || lessons[0];
      const index = Math.min(stepNumber - 1, lesson.steps.length - 1);
      const key = `lesson-${lesson.number}`;

      topbar.set({
        crumb: `Lesson ${lesson.number}: ${lesson.title}`,
        progress: `${lesson.number} / ${lessons.length}`,
        mode: 'lesson',
      });

      if (view instanceof LessonView && currentKey === key) {
        if (view.stepIndex !== index) view.setStep(index);
        return;
      }
      if (view) view.destroy();
      main.innerHTML = '';
      currentKey = key;
      view = new LessonView(main, lesson, index, navigate);
      return;
    }

    if (view) {
      view.destroy();
      view = null;
    }
    currentKey = 'home';
    topbar.set({ crumb: '', progress: '', mode: parts[0] === 'about' ? 'home' : 'home' });
    if (parts[0] === 'about') {
      import('./ui/about.js').then(({ renderAbout }) => {
        main.innerHTML = '';
        renderAbout(main);
      });
    } else {
      main.innerHTML = '';
      renderHome(main);
    }
    document.title = 'YOLO from Scratch — an interactive course';
  }

  window.addEventListener('hashchange', route);
  route();
}
