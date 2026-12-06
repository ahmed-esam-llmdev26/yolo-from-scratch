import { vizFrame, controlsBar, group, text, rect, bbox, C } from './kit.js';
import { segmented } from '../ui/dom.js';
import { isoScene } from './iso-street.js';

const MODES = {
  classify: {
    label: 'Classify',
    blurb: 'one label for the whole image: street 0.98',
  },
  detect: {
    label: 'Detect',
    blurb: 'labels + boxes + confidence, per object',
  },
  segment: {
    label: 'Segment',
    blurb: 'a mask for every object, pixel by pixel',
  },
};

export default function taskSwitcher(props = {}) {
  const { wrap, svg } = vizFrame();
  const caption = document.createElement('div');
  caption.className = 'readout';
  let mode = props.mode || 'classify';

  function render() {
    svg.innerHTML = '';
    svg.append(isoScene({ mode }));

    caption.innerHTML = '';
    const tag = document.createElement('span');
    tag.innerHTML = `<b>${MODES[mode].label}</b> &nbsp;${MODES[mode].blurb}`;
    caption.append(tag);
  }

  const tabs = segmented({
    ariaLabel: 'Detection task',
    value: mode,
    options: Object.entries(MODES).map(([value, m]) => ({ value, label: m.label })),
    onChange: (value) => {
      mode = value;
      render();
    },
  });

  render();
  wrap.append(caption, controlsBar(tabs));
  return { el: wrap };
}
