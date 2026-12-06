const KEY = 'yolo-course-progress-v1';

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : { lessons: {}, last: null };
  } catch {
    return { lessons: {}, last: null };
  }
}

function write(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable in private mode */
  }
}

export const progress = {
  get() {
    return read();
  },
  completeStep(lessonNumber, stepIndex) {
    const state = read();
    const prev = state.lessons[lessonNumber] ?? -1;
    if (stepIndex > prev) state.lessons[lessonNumber] = stepIndex;
    state.last = { lesson: lessonNumber, step: stepIndex };
    write(state);
  },
  completeLesson(lessonNumber, totalSteps) {
    const state = read();
    state.lessons[lessonNumber] = totalSteps - 1;
    state.last = { lesson: lessonNumber, step: totalSteps - 1 };
    write(state);
  },
  isStepDone(lessonNumber, stepIndex) {
    return (read().lessons[lessonNumber] ?? -1) >= stepIndex;
  },
  lessonDone(lessonNumber, totalSteps) {
    return (read().lessons[lessonNumber] ?? -1) >= totalSteps - 1;
  },
  last() {
    return read().last;
  },
  completedCount() {
    const state = read();
    return Object.keys(state.lessons).length;
  },
  reset() {
    write({ lessons: {}, last: null });
  },
};
