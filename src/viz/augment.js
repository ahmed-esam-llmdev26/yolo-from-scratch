import { vizFrame, controlsBar, text, rect, group, C } from './kit.js';
import { streetScene, IMAGE } from './scene.js';

export default function augment() {
  const { wrap, svg } = vizFrame();
  const state = { flip: false, crop: 1, jitter: false, mosaic: false };
  const caption = document.createElement('div');
  caption.className = 'readout';

  function render() {
    svg.innerHTML = '';
    if (state.mosaic) {
      for (let r = 0; r < 2; r += 1) {
        for (let c = 0; c < 2; c += 1) {
          const copy = streetScene({ dim: 0, showFrame: false });
          const w = IMAGE.w / 2 - 6;
          const h = IMAGE.h / 2 - 6;
          copy.setAttribute('transform', `translate(${IMAGE.x + c * (w + 6)} ${IMAGE.y + r * (h + 6)}) scale(${w / IMAGE.w} ${h / IMAGE.h})`);
          svg.append(copy);
        }
      }
    } else {
      const scene = group({});
      scene.append(streetScene({ dim: 0, showFrame: false }));
      let transform = '';
      if (state.flip) transform += `translate(${IMAGE.x * 2 + IMAGE.w} 0) scale(-1 1) `;
      if (state.crop > 1) {
        const cx = IMAGE.x + IMAGE.w / 2;
        const cy = IMAGE.y + IMAGE.h / 2;
        transform += `translate(${cx} ${cy}) scale(${state.crop}) translate(${-cx} ${-cy}) `;
      }
      if (transform) scene.setAttribute('transform', transform);
      if (state.jitter) scene.style.filter = 'hue-rotate(35deg) saturate(1.5) brightness(1.12)';
      svg.append(scene);
    }

    svg.append(rect(IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, { stroke: C.line, sw: 2, rx: 14 }));

    const parts = [];
    if (state.flip) parts.push('horizontal flip');
    if (state.crop > 1) parts.push('random crop');
    if (state.jitter) parts.push('colour jitter');
    if (state.mosaic) parts.push('mosaic of four');
    caption.innerHTML = `<b>${parts.length ? parts.join(' + ') : 'original'}</b> &nbsp;the label is transformed with the pixels`;
  }

  function button(label, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-btn';
    btn.style.height = '30px';
    btn.style.fontSize = '12px';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }

  render();
  wrap.append(caption, controlsBar(
    button('Flip', () => { state.flip = !state.flip; render(); }),
    button('Crop', () => { state.crop = state.crop > 1 ? 1 : 1.45; render(); }),
    button('Colour jitter', () => { state.jitter = !state.jitter; render(); }),
    button('Mosaic', () => { state.mosaic = !state.mosaic; render(); })
  ));
  return { el: wrap };
}
