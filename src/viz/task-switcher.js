import { vizFrame, controlsBar, group, text, rect, bbox, C } from './kit.js';
import { segmented } from '../ui/dom.js';
import { streetScene, OBJECTS, IMAGE } from './scene.js';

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
    svg.append(streetScene({ dim: mode === 'classify' ? 0.2 : 0 }));

    if (mode === 'classify') {
      const label = group(
        { transform: `translate(${IMAGE.x + 24} ${IMAGE.y + 24})` },
        rect(0, 0, 250, 56, { fill: 'var(--bg)', opacity: 0.82, rx: 10, stroke: C.accent, sw: 2 }),
        text(18, 36, 'street scene', { size: 22, weight: 600 }),
        text(160, 36, '0.98', { size: 20, mono: true, fill: C.accent })
      );
      svg.append(label);
      svg.append(
        text(IMAGE.x + IMAGE.w / 2, IMAGE.y + IMAGE.h + 40, 'What is this image? One answer for all 920 x 560 pixels.', {
          size: 19,
          anchor: 'middle',
          fill: C.faint,
        })
      );
    }

    if (mode === 'detect') {
      for (const obj of OBJECTS) {
        svg.append(bbox([IMAGE.x + obj.box[0], IMAGE.y + obj.box[1], obj.box[2], obj.box[3]], { color: obj.color, label: obj.label, conf: 0.91 }));
      }
    }

    if (mode === 'segment') {
      for (const obj of OBJECTS) {
        const [x, y, w, h] = obj.box;
        svg.append(
          group(
            {},
            rect(IMAGE.x + x + 6, IMAGE.y + y + 6, w - 12, h - 12, { fill: obj.color, opacity: 0.28, rx: 26 }),
            bbox([IMAGE.x + x, IMAGE.y + y, w, h], { color: obj.color, label: obj.label, sw: 2 })
          )
        );
      }
    }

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
