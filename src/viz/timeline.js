import { C } from './kit.js';

const VERSIONS = [
  {
    year: '2015',
    name: 'YOLOv1',
    tag: 'one shot',
    line: 'Detection as a single regression problem',
    detail:
      'One CNN sees the whole image once and outputs a 7 x 7 grid of predictions. Two boxes per cell, 45 FPS on a Titan X, 63.4 mAP on VOC 2007. Fast, but weak on small objects and on objects that share a cell.',
  },
  {
    year: '2016',
    name: 'YOLOv2',
    tag: 'anchors',
    line: 'Anchors, batch norm, better boxes',
    detail:
      '19 x 19 grid, convolutional predictions, batch normalisation and anchor boxes chosen by k-means on the training set. The passthrough layer keeps fine detail. YOLO9000 trained on 9000 classes.',
  },
  {
    year: '2018',
    name: 'YOLOv3',
    tag: 'three scales',
    line: 'Predictions at three resolutions',
    detail:
      'A Darknet-53 backbone feeds three detection heads (13, 26, 52) so small, medium and large objects each get a scale. Independent logistic classifiers per class instead of softmax. This is the version most tutorials still teach.',
  },
  {
    year: '2020',
    name: 'YOLOv4',
    tag: 'the recipe',
    line: 'Bag of freebies',
    detail:
      'CSPDarknet53 backbone, SPP and PANet neck, mosaic and CutMix augmentation, CIoU loss, self-adversarial training. Accuracy jumped without slowing inference.',
  },
  {
    year: '2020',
    name: 'YOLOv5',
    tag: 'the toolchain',
    line: 'PyTorch, one command to train',
    detail:
      'Ultralytics rewrote YOLO in PyTorch with a training pipeline, export to ONNX/CoreML/TFLite and a clean CLI. The reason most people can train a detector in an afternoon.',
  },
  {
    year: '2023',
    name: 'YOLOv8',
    tag: 'anchor-free',
    line: 'No anchors, decoupled head',
    detail:
      'Anchor-free predictions with a decoupled classification and regression head, Task-Aligned Assigner for label assignment, C2f blocks. Simpler heads, better accuracy, and one API for detect/segment/classify/pose.',
  },
  {
    year: '2024',
    name: 'YOLO11',
    tag: 'efficiency',
    line: 'Better blocks, same interface',
    detail:
      'C3k2 blocks and a C2PSA attention module, a refined neck, fewer parameters for more accuracy. Still anchor-free, still NMS at inference.',
  },
  {
    year: '2026',
    name: 'YOLO26',
    tag: 'end to end',
    line: 'NMS-free, DFL-free, edge-first',
    detail:
      'A one-to-one head produces final detections directly, so no NMS step. Distribution Focal Loss removed, MuSGD optimiser, Progressive Loss balancing and STAL for small objects. Up to 43% faster CPU inference than YOLO11n.',
  },
];

export default function timeline(props = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'viz';
  let selected = props.selected ?? VERSIONS.length - 1;

  const rail = document.createElement('div');
  rail.className = 'timeline-rail';

  const detail = document.createElement('div');
  detail.className = 'timeline-detail';

  function render() {
    rail.innerHTML = '';
    VERSIONS.forEach((version, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `timeline-node${index === selected ? ' is-active' : ''}`;
      card.innerHTML = `<span class="tl-year">${version.year}</span><span class="tl-name">${version.name}</span><span class="tl-tag">${version.tag}</span>`;
      card.addEventListener('click', () => {
        selected = index;
        render();
      });
      rail.append(card);
    });

    const v = VERSIONS[selected];
    detail.innerHTML = `
      <div class="tl-detail-head"><span class="tl-detail-year">${v.year}</span><h3>${v.name}</h3><span class="tl-detail-tag">${v.tag}</span></div>
      <p class="tl-detail-line">${v.line}</p>
      <p>${v.detail}</p>
    `;
  }

  render();
  wrap.append(rail, detail);
  return { el: wrap };
}
