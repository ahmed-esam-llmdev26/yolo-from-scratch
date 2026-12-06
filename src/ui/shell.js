import { h } from './dom.js';
import { toggleTheme, themeIcon } from './theme.js';

const MARK = `<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="none" stroke="currentColor" stroke-opacity=".22"/><g fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"><path d="M8 8h4M8 8v4M24 8h-4M24 8v4M8 24h4M8 24v-4M24 24h-4M24 24v-4"/></g><rect x="12.5" y="13.5" width="7" height="5" rx="1" fill="var(--accent)"/></svg>`;

export function renderTopbar(root) {
  const crumb = h('span', { class: 'crumb' });
  const progressLabel = h('span', { class: 'lesson-progress' });
  const menu = h('button', {
    class: 'icon-btn outline-toggle',
    type: 'button',
    'aria-label': 'Open course contents',
    onclick: () => window.dispatchEvent(new CustomEvent('toggle-outline')),
  });
  menu.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';

  const theme = h(
    'button',
    {
      class: 'icon-btn',
      type: 'button',
      'aria-label': 'Toggle color theme',
      onclick: () => {
        toggleTheme();
        theme.innerHTML = themeIcon();
      },
    }
  );
  theme.innerHTML = themeIcon();

  const nav = h(
    'nav',
    { class: 'topnav', 'aria-label': 'Main' },
    h('a', { href: '#/', 'data-nav': 'course' }, 'Course'),
    h('a', { href: '#/about', 'data-nav': 'about' }, 'About')
  );

  const bar = h(
    'header',
    { class: 'topbar' },
    menu,
    h(
      'a',
      { class: 'brand', href: '#/' },
      h('span', { html: MARK }),
      h('span', { class: 'brand-name' }, 'YOLO ', h('em', {}, 'from scratch'))
    ),
    h('span', { class: 'topbar-divider', 'aria-hidden': 'true' }),
    nav,
    crumb,
    h('div', { class: 'topbar-spacer' }),
    progressLabel,
    theme
  );

  root.append(bar);

  return {
    set({ crumb: crumbText = '', progress = '', mode = 'home' } = {}) {
      crumb.textContent = crumbText;
      progressLabel.textContent = progress;
      menu.style.display = mode === 'lesson' ? '' : 'none';
      nav.classList.toggle('is-lesson', mode === 'lesson');
      crumb.classList.toggle('is-visible', mode === 'lesson' && Boolean(crumbText));
    },
  };
}
