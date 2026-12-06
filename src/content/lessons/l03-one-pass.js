export default {
  number: 3,
  phase: 1,
  title: 'From sliding windows to one forward pass',
  summary: 'Why looking everywhere is expensive, and what YOLO does instead.',
  minutes: 13,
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
      body: `<p>With a 150-pixel window stepping 46 pixels at a time, this 920 x 560 scene needs <strong>153 windows</strong>: 17 across, 9 down. Step 16 pixels instead and it is over a thousand. And you still have to try several window sizes, because a dog and a bus are not the same shape.</p>
        <p>At 30 frames per second that budget is gone before you start. This is why the sliding-window family was accurate but rarely real-time.</p>`,
      worked: {
        title: 'Windows are quadratic in step size',
        lines: [
          'window 150, image 920 x 560',
          'step 46   cols 17  rows 9    ->    153 windows',
          'step 23   cols 34  rows 18   ->    612 windows',
          'step 11   cols 71  rows 38   ->  2,698 windows',
          '',
          'x4 the resolution, x16 the network calls',
        ],
      },
    },
    {
      title: "YOLO's bet",
      viz: 'sliding',
      props: {},
      caption: 'Instead of many crops, one pass over the whole image.',
      body: `<p>A convolutional network already slides filters over the whole image internally. YOLO's insight was to reuse that: divide the final feature map into a grid and let each cell predict the objects whose centre falls inside it.</p>
        <p>One forward pass. Every cell predicts at the same time. No crops, no second network, no proposal step.</p>
        <p>The price is precision on small objects, which is why later versions add multiple scales. But the speed is why YOLO is everywhere.</p>`,
      worked: {
        title: 'The same question, two ways',
        lines: [
          'sliding window 153 crops x a full CNN each',
          'YOLOv1  1 pass, 7x7x2 boxes = 98 predictions',
          '',
          'the predictions come out of a network that was',
          'already looking at the whole image',
        ],
      },
      exercise: {
        q: `<p>You halve the stride and keep everything else the same. Roughly how much slower does a sliding-window detector get, and what does a one-shot detector do instead?</p>`,
        a: `<p>Roughly four times slower, because both the number of columns and the number of rows double. A one-shot detector is unaffected: the grid is fixed by the network's architecture, not by how finely you scan, so the same single pass produces the same number of predictions whether you asked for a fine scan or a coarse one.</p>`,
      },
    },
    {
      title: 'Two families, one trade-off',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'Two-stage detectors propose then classify. One-stage detectors predict directly.',
      body: `<p>Faster R-CNN and its descendants are <strong>two-stage</strong>: a region proposal network suggests a few thousand candidate boxes, then a second head classifies and refines each one. Very accurate, comparatively slow.</p>
        <p>YOLO, SSD and RetinaNet are <strong>one-stage</strong>: predict classes and boxes directly from the feature map. Faster, and modern versions have closed most of the accuracy gap.</p>
        <p>When someone says "real-time object detection", they almost always mean the second family.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>One-stage detectors start with a brutal class imbalance: of the thousands of predictions per image, only a handful contain a real object. If you average the loss over everything equally, "background" dominates and the model learns to predict nothing. RetinaNet's focal loss and YOLO's objectness term exist to fix exactly this, and it is the first thing to check when a model trains smoothly and detects nothing.</p>`,
      },
    },
    {
      title: 'Where the time actually goes',
      viz: 'architecture',
      props: { selected: 'stem' },
      caption: 'Almost all the compute is in the backbone, not the head.',
      body: `<p>People assume the expensive part of a detector is producing boxes. It is not. The head is a couple of small convolutions. The backbone, the part that turns 640 x 640 x 3 into a feature map, is where nearly every multiplication happens.</p>
        <p>That is why every speed improvement in the family is a backbone story: fewer layers, cheaper blocks, better use of the GPU. It is also why a nano model and an extra-large model differ mostly in width and depth, not in how many boxes they output.</p>`,
      worked: {
        title: 'One frame of a small detector',
        lines: [
          'backbone  640x640x3 -> 20x20x256   ~4.0 GFLOPs',
          'neck      three scales fused       ~0.6 GFLOPs',
          'head      20x20x256 -> 20x20x3x85  ~0.05 GFLOPs',
          '',
          'the head is about 1% of the work',
        ],
      },
    },
    {
      title: 'The trade-off you are choosing',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'Every detector choice is a budget: accuracy, speed, or size.',
      body: `<p>There is no best detector, only a detector that fits a budget. A drone tracking a runner has 20 milliseconds per frame and no GPU. A medical review tool has a second per image and cares about missing a lesion more than about latency.</p>
        <p>Practical order of decisions: first the constraint (latency, memory, hardware), then the accuracy you need at that constraint, then the smallest model that clears it. Starting from "the biggest model" and then trying to make it fast is how projects stall.</p>`,
      exercise: {
        q: `<p>You are deploying to a phone and the model must run at 15 frames per second. What do you measure first, and what do you do if the model misses that?</p>`,
        a: `<p>Measure the end-to-end time on the actual phone for one frame, including pre-processing and post-processing, because the network is often not the slowest part. If it misses 15 FPS, shrink before you redesign: pick a smaller variant in the same family, lower the input resolution (640 to 416 is roughly a 2.4x reduction in compute), then quantise. Only after those do you change architecture.</p>`,
      },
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
    {
      title: 'The latency budget',
      viz: 'architecture',
      props: { selected: 'neck' },
      caption: 'Thirty frames per second is 33 milliseconds, for everything.',
      body: `<p>Real-time is a budget, not a compliment. At 30 FPS every stage of your pipeline shares 33 milliseconds: decoding the frame, resizing, the network, post-processing, and drawing. The network is usually the biggest slice, and it is never the only slice.</p>
        <p>This is where the one-shot advantage shows up. A detector that needs a second pass per proposal spends its whole budget on the first image.</p>`,
      worked: {
        title: 'One frame at 30 FPS',
        lines: [
          'budget for the whole frame        33.3 ms',
          '  decode + resize                  3 ms',
          '  network, nano model on CPU      18 ms',
          '  NMS + decode                     2 ms',
          '  draw + encode                    4 ms',
          '  headroom                         6 ms',
        ],
      },
      warn: {
        label: 'What breaks',
        body: `<p>Benchmarks are measured on a GPU with a batch of images. Your deployment is one image on a CPU or a phone, which is a different machine and a different number. Measure the model you will ship, on the device you will ship it on, before you promise a frame rate.</p>`,
      },
    },
  ],
};
