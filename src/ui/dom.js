export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  applyProps(el, props);
  append(el, children);
  return el;
}

export function s(tag, props = {}, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.setAttribute('class', value);
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else el.setAttribute(key, value);
  }
  append(el, children);
  return el;
}

function applyProps(el, props) {
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else if (key === 'html') el.innerHTML = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'ref' && typeof value === 'function') value(el);
    else el.setAttribute(key, value);
  }
}

function append(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function formatNumber(value, digits = 2) {
  return Number(value).toFixed(digits);
}

/** Small helper that turns an <input type=range> into a labelled control. */
export function slider({ label, min = 0, max = 1, step = 0.01, value, onInput, format }) {
  const out = h('span', { class: 'val' }, format ? format(value) : value);
  const input = h('input', {
    type: 'range',
    min,
    max,
    step,
    value,
    'aria-label': label,
    oninput: (event) => {
      const v = Number(event.target.value);
      out.textContent = format ? format(v) : v;
      onInput(v);
    },
  });
  const wrap = h('div', { class: 'control' }, h('label', {}, label), input, out);
  return wrap;
}

export function segmented({ options, value, onChange, ariaLabel }) {
  const wrap = h('div', { class: 'segmented', role: 'group', 'aria-label': ariaLabel || 'options' });
  for (const option of options) {
    const btn = h(
      'button',
      {
        type: 'button',
        'aria-pressed': String(option.value === value),
        onclick: () => {
          for (const child of wrap.children) child.setAttribute('aria-pressed', 'false');
          btn.setAttribute('aria-pressed', 'true');
          onChange(option.value);
        },
      },
      option.label
    );
    wrap.append(btn);
  }
  return wrap;
}

export function readout(items) {
  const el = h('div', { class: 'readout' });
  for (const [label, value, tone] of items) {
    el.append(h('span', {}, `${label} `, h('b', { class: tone || '' }, value)));
  }
  return el;
}
