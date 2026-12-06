export default {
  number: 3,
  phase: 1,
  title: 'From sliding windows to one forward pass',
  summary: 'Why looking everywhere is expensive, and what YOLO does instead.',
  minutes: 6,
  steps: [
    {
      title: 'The brute-force detector',
      viz: 'sliding',
      props: {},
      caption: 'A classifier sliding over the image, one window at a time.',
      body: `<p>Before one-shot detectors, the simplest way to find objects was to move a window across the image and ask a classifier "is there a car in this crop?" at every position.</p>
        <p>It works. It is also absurdly wasteful: most windows contain nothing, and each one is a full network call.</p>`,
      try: 'Press Slide and watch the counter climb.',
    },
    {
      title: 'The cost of looking everywhere',
      viz: 'sliding',
      props: {},
      caption: 'Windows multiply, and each one costs a forward pass.',
      body: `<p>With a 150-pixel window stepping 46 pixels at a time, this small scene already needs <strong>130 windows</strong>. Step 16 pixels and it is over a thousand. And you still have to try several window sizes, because a dog and a bus are not the same shape.</p>
        <p>At 30 frames per second that budget is gone before you start. This is why the two-stage and sliding-window families were accurate but rarely real-time.</p>`,
    },
    {
      title: "YOLO's bet",
      viz: 'sliding',
      props: {},
      caption: 'Instead of many crops, one pass over the whole image.',
      body: `<p>A convolutional network already slides filters over the whole image internally. YOLO's insight was to reuse that: divide the final feature map into a grid and let each cell predict the objects whose centre falls inside it.</p>
        <p>One forward pass. Every cell predicts at the same time. No crops, no second network, no proposal step.</p>
        <p>The price is precision on small objects, which is why later versions add multiple scales. But the speed is why YOLO is everywhere.</p>`,
    },
    {
      title: 'Two families, one trade-off',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'Two-stage detectors propose then classify. One-stage detectors predict directly.',
      body: `<p>Faster R-CNN and its descendants are <strong>two-stage</strong>: a region proposal network suggests a few thousand candidate boxes, then a second head classifies and refines each one. Very accurate, comparatively slow.</p>
        <p>YOLO, SSD and RetinaNet are <strong>one-stage</strong>: predict classes and boxes directly from the feature map. Faster, and modern versions have closed most of the accuracy gap.</p>
        <p>When someone says "real-time object detection", they almost always mean the second family.</p>`,
    },
    {
      title: 'What is left to understand',
      viz: 'architecture',
      props: { selected: 'neck' },
      caption: 'The pieces you will build up in the next ten lessons.',
      body: `<p>You now have the two halves of the story: pixels become features, and features become predictions.</p>
        <p>The rest of the course fills in the middle. How the grid assigns responsibility, what exactly a cell outputs, how duplicates are removed, how anchors and multiple scales work, what the loss measures, how training is run, and how you know whether the model is any good.</p>
        <p>After that you train a detector on your own data, and then build a small one from scratch in PyTorch so none of it is a black box.</p>`,
      try: 'Click any block in the diagram to see what it does.',
    },
  ],
};
