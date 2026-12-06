export default {
  number: 11,
  phase: 4,
  title: 'The YOLO family tree',
  summary: 'Ten years of changes, and which ones actually mattered.',
  minutes: 14,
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
    {
      title: 'Ten years, in numbers',
      viz: 'timeline',
      props: { selected: 7 },
      caption: 'What each generation actually bought.',
      body: `<p>The family tree reads like a list of features, but the useful comparison is what each version did to the accuracy-speed curve. Each generation moved the curve, rather than sliding along it.</p>
        <p>Treat published numbers as directional, not exact: they depend on hardware, input size and the benchmark. The shape of the progress is what you should remember.</p>`,
      worked: {
        title: 'The same benchmark, ten years apart',
        lines: [
          'YOLOv1  2015   45 FPS  Titan X  63.4 mAP  VOC07',
          'YOLOv3  2018   30 FPS  Titan X  57.9 mAP  COCO50',
          'YOLOv8  2023   80 FPS  A100     53.9 mAP  COCO5-95',
          'YOLO26  2026   up to 43% faster on CPU (nano)',
          '',
          'different benchmarks: read the trend, not digits',
        ],
      },
      exercise: {
        q: `<p>You need a detector that runs on a Raspberry Pi at 5 FPS. Which part of the family tree matters most to you, and which does not?</p>`,
        a: `<p>CPU inference speed and model size matter most, which points at the nano variant of the newest generation, since YOLO26's headline gain is exactly CPU latency. mAP differences of a few points matter least, because at 5 FPS you are already trading accuracy for speed and the deployment bottleneck is the board, not the benchmark.</p>`,
      },
    },
    {
      title: 'What stayed the same',
      viz: 'architecture',
      props: { selected: 'neck' },
      caption: 'Ten years of change around an unchanged core.',
      body: `<p>Strip the version numbers and the same five ideas are still there in 2026: a backbone that turns pixels into features, a neck that fuses scales, a grid of cells, a per-cell prediction of a box and a class, and a way to remove duplicates.</p>
        <p>What changed is everything around them: better blocks, better assignment, better losses, better tooling. That is why learning one version carefully transfers to the rest.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>The most common upgrade mistake is assuming an old trick still applies. Anchor tuning, mosaic in the last ten epochs, and NMS settings are all version-specific. Read the training defaults of the version you actually installed instead of copying a recipe from a two-year-old tutorial.</p>`,
      },
    },
  ],
};
