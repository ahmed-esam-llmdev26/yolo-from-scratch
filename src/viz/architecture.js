import { vizFrame, text, rect, line, group, C, path } from './kit.js';

const BLOCKS = [
  { id: 'input', x: 40, y: 240, w: 120, h: 140, label: 'input', sub: '640x640x3', color: C.faint, detail: 'The image is resized to a square (640 x 640 by default) and normalised. Three channels, 8 bits each: about 1.2 million numbers per image.' },
  { id: 'stem', x: 210, y: 70, w: 190, h: 64, label: 'conv stem', sub: '320x320x32', color: C.cyan, detail: 'A strided convolution halves the resolution and turns pixels into features. From here on the network never sees the image again, only feature maps.' },
  { id: 'stage2', x: 210, y: 156, w: 190, h: 64, label: 'C2f block', sub: '160x160x64', color: C.cyan, detail: 'Repeated convolutions with residual connections. Early stages keep fine detail: edges, corners, textures. Small objects live here.' },
  { id: 'stage3', x: 210, y: 242, w: 190, h: 64, label: 'C2f block', sub: '80x80x128', color: C.cyan, detail: 'The P3 feature map. 80 x 80 cells over a 640 pixel image: each cell covers 8 pixels, which is why this is the head used for small objects.' },
  { id: 'stage4', x: 210, y: 328, w: 190, h: 64, label: 'C2f block', sub: '40x40x256', color: C.cyan, detail: 'P4. Receptive field grows: each cell now summarises a 16 x 16 pixel patch of the original image.' },
  { id: 'stage5', x: 210, y: 414, w: 190, h: 64, label: 'SPPF', sub: '20x20x512', color: C.cyan, detail: 'Spatial Pyramid Pooling, fast version: max-pools at several sizes and concatenates. The deepest, most semantic map, best for large objects.' },
  { id: 'neck', x: 470, y: 240, w: 190, h: 140, label: 'neck', sub: 'FPN + PAN', color: C.violet, detail: 'The neck mixes scales: a top-down path carries semantics down to the fine maps, a bottom-up path carries detail back up. Every head sees both context and detail.' },
  { id: 'head3', x: 720, y: 120, w: 220, h: 70, label: 'head P3', sub: '80x80 x (4+1+80)', color: C.accent, detail: 'Small-object head. Every one of the 80 x 80 cells predicts a box, an objectness score and 80 class probabilities.' },
  { id: 'head4', x: 720, y: 250, w: 220, h: 70, label: 'head P4', sub: '40x40 x (4+1+80)', color: C.accent, detail: 'Medium-object head, 40 x 40 cells. Same weights structure, different resolution.' },
  { id: 'head5', x: 720, y: 380, w: 220, h: 70, label: 'head P5', sub: '20x20 x (4+1+80)', color: C.accent, detail: 'Large-object head. Only 400 cells, but each one sees a huge part of the image.' },
];

export default function architecture(props = {}) {
  const { wrap, svg } = vizFrame();
  let selected = props.selected || 'neck';
  const detail = document.createElement('div');
  detail.className = 'viz-note';

  function render() {
    svg.innerHTML = '';
    svg.append(text(40, 40, 'one image in, thousands of predictions out', { size: 18, fill: C.faint, letter: '0.05em' }));

    // arrows
    const arrow = (x1, y1, x2, y2) => {
      svg.append(line(x1, y1, x2, y2, { stroke: C.line, sw: 2 }));
      svg.append(path(`M${x2} ${y2} l -8 -4 l 0 8 z`, { fill: C.line }));
    };
    arrow(160, 310, 206, 300);
    arrow(400, 240, 466, 300);
    arrow(660, 300, 716, 155);
    arrow(660, 310, 716, 285);
    arrow(660, 320, 716, 415);

    for (const block of BLOCKS) {
      const active = block.id === selected;
      const g = group({});
      g.style.cursor = 'pointer';
      g.append(
        rect(block.x, block.y, block.w, block.h, {
          fill: active ? block.color : 'var(--surface)',
          opacity: active ? 0.18 : 1,
          stroke: active ? block.color : C.line,
          sw: active ? 2.5 : 1.5,
          rx: 10,
        })
      );
      g.append(text(block.x + 14, block.y + (block.h > 90 ? 34 : 27), block.label, { size: 17, weight: 600, fill: active ? block.color : C.text }));
      g.append(text(block.x + 14, block.y + (block.h > 90 ? 60 : 50), block.sub, { size: 13, mono: true, fill: C.faint }));
      if (block.h > 90) g.append(text(block.x + 14, block.y + 86, 'backbone / neck', { size: 12, fill: C.faint }));
      g.addEventListener('click', () => {
        selected = block.id;
        render();
      });
      svg.append(g);
    }

    const block = BLOCKS.find((b) => b.id === selected);
    detail.innerHTML = `<b>${block.label}</b> <span class="mono">${block.sub}</span><br>${block.detail}`;
  }

  render();
  wrap.append(detail);
  wrap.style.gap = '6px';
  return { el: wrap };
}
