import { h } from './dom.js';

const KEYWORDS = {
  python: 'import|from|as|def|return|for|in|if|else|elif|while|with|class|try|except|lambda|None|True|False|not|and|or|pass|raise|yield|global|assert|is|break|continue',
  js: 'const|let|var|function|return|if|else|for|of|in|new|class|import|export|default|await|async|throw|try|catch|typeof|instanceof|this|null|undefined|true|false',
  bash: 'uv|pip|python|yolo|git|cd|npm|npx|export|source|curl|wget|colab|ultralytics',
};

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Dependency-free tinting for short teaching snippets: comments, strings, numbers, keywords. */
export function highlight(source, lang = 'python') {
  const escaped = escapeHtml(source);
  const pattern = new RegExp(
    [
      '(#[^\\n]*|//[^\\n]*)', // 1 comment
      '("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\')', // 2 string
      '\\b(\\d+\\.?\\d*)\\b', // 3 number
      `\\b(${KEYWORDS[lang] || KEYWORDS.python})\\b`, // 4 keyword
    ].join('|'),
    'g'
  );
  return escaped.replace(pattern, (match, comment, str, num, keyword) => {
    if (comment) return `<span class="tok-c">${comment}</span>`;
    if (str) return `<span class="tok-s">${str}</span>`;
    if (num) return `<span class="tok-n">${num}</span>`;
    if (keyword) return `<span class="tok-k">${keyword}</span>`;
    return match;
  });
}

export function codeBlock({ source, lang = 'python', title = '' }) {
  const pre = h('pre', {});
  pre.innerHTML = highlight(source, lang);
  const copy = h(
    'button',
    {
      class: 'code-copy',
      type: 'button',
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(source);
          copy.textContent = 'Copied';
          setTimeout(() => (copy.textContent = 'Copy'), 1400);
        } catch {
          copy.textContent = 'Select manually';
        }
      },
    },
    'Copy'
  );
  return h(
    'div',
    { class: 'code-block' },
    h('div', { class: 'code-head' }, h('span', {}, title || lang), copy),
    pre
  );
}
