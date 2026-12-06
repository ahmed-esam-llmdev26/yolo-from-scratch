export default {
  number: 11,
  phase: 4,
  title: 'The YOLO family tree',
  summary: 'Ten years of changes, and which ones actually mattered.',
  minutes: 8,
  steps: [
    {
      title: '2015: one shot',
      viz: 'timeline',
      props: { selected: 0 },
      caption: 'YOLOv1 turns detection into regression.',
      body: `<p>The first version was almost aggressively simple: one CNN, a 7 x 7 grid, two boxes per cell, 24 convolutional layers and two fully connected ones.</p>
        <p>It ran at 45 frames per second and beat the real-time detectors of its day. It was also worse than the accurate two-stage detectors, especially on small objects. Both facts are in the paper.</p>`,
      try: 'Click along the timeline to see what each version added.',
    },
    {
      title: '2016 to 2018: anchors and scales',
      viz: 'timeline',
      props: { selected: 2 },
      caption: 'v2 adds anchors, v3 adds three resolutions.',
      body: `<p>YOLOv2 replaced the fully connected layers with convolutions, added batch normalisation, and introduced anchor boxes chosen by k-means. YOLOv3 added predictions at three scales and swapped softmax for independent logistic classifiers.</p>
        <p>By 2018 the shape of the modern detector was in place: a backbone, a multi-scale neck, and heads that predict boxes relative to priors.</p>`,
    },
    {
      title: '2020: the recipe and the toolchain',
      viz: 'timeline',
      props: { selected: 4 },
      caption: 'v4 improved training. v5 made it usable.',
      body: `<p>YOLOv4 was a careful collection of training tricks: mosaic augmentation, CIoU loss, a better backbone and neck. It proved that training details can be worth as much as architecture.</p>
        <p>YOLOv5, from Ultralytics, was the one that changed who could train a detector: a PyTorch implementation with a CLI, sane defaults and export to every deployment target. Most people who say "I trained a YOLO" started here.</p>`,
    },
    {
      title: '2023 to 2024: anchor-free',
      viz: 'timeline',
      props: { selected: 6 },
      caption: 'v8 removes anchors, v11 tunes the blocks.',
      body: `<p>YOLOv8 dropped anchors entirely: each cell predicts distances to the four sides of the box, with a decoupled head and a task-aligned assigner. Simpler heads, fewer hyperparameters, better accuracy.</p>
        <p>YOLO11 kept that design and improved the blocks: C3k2 and a C2PSA attention module, fewer parameters for more accuracy.</p>`,
    },
    {
      title: '2026: end to end',
      viz: 'timeline',
      props: { selected: 7 },
      caption: 'YOLO26 removes NMS from inference.',
      body: `<p>YOLO26, public since January 2026, adds a one-to-one head that produces final detections directly, so no NMS step is needed. It also removes Distribution Focal Loss, switches to a MuSGD optimiser, and adds progressive loss balancing and small-target-aware assignment.</p>
        <p>The headline number is not accuracy: it is up to 43% faster CPU inference for the nano model, and a deployment pipeline with one less moving part.</p>`,
    },
    {
      title: 'What actually changed',
      viz: 'architecture',
      props: { selected: 'head5' },
      caption: 'The architecture stayed boring. The details did the work.',
      body: `<p>Across ten years, the backbone got better, the neck got standardised, and the head got simpler. The grid, the confidence score, the box encoding and the loss stayed recognisable.</p>
        <p>What changed most was everything around the model: label assignment, training recipes, export formats, and the tooling that lets one person train a detector on a laptop.</p>`,
    },
  ],
};
