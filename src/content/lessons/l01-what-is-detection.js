export default {
  number: 1,
  phase: 1,
  title: 'What object detection actually is',
  summary: 'Classification, detection and segmentation are three answers to three different questions.',
  minutes: 12,
  steps: [
    {
      title: 'One image, three questions',
      viz: 'task-switcher',
      props: { mode: 'classify' },
      caption: 'The same street scene, three ways of describing it.',
      body: `<p>A model can answer three different questions about this picture, and they are not the same question.</p>
        <p><strong>What is in it?</strong> That is classification. <strong>What is in it, and where?</strong> That is detection. <strong>Which pixels belong to what?</strong> That is segmentation.</p>
        <p>YOLO is a detector. Its job is the middle question: a list of objects, each with a rectangle around it.</p>`,
      try: 'Switch between the three tabs above the scene and watch what changes.',
    },
    {
      title: 'Classification gives one answer',
      viz: 'task-switcher',
      props: { mode: 'classify' },
      caption: 'A classifier reduces the whole image to one label and one confidence.',
      body: `<p>A classifier looks at 920 x 560 pixels and produces a single vector: one score per class. The highest score wins.</p>
        <p>That is useful, and it is also useless the moment you need to know <em>where</em>. A photo with one car and a photo with forty cars produce the same shape of answer: <code>[0.02, 0.97, 0.01]</code>.</p>
        <p>Detection exists because "car" is not enough when the car is the thing you have to act on.</p>`,
      worked: {
        title: 'What the classifier actually returns',
        lines: [
          'image  920 x 560 x 3   = 1,545,600 numbers in',
          'scores [car 0.02, person 0.97, dog 0.01]',
          'answer "person"        = 1 label out',
          '',
          'two people in the frame -> still 1 label',
        ],
      },
    },
    {
      title: 'Detection answers with coordinates',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'Each box is four numbers plus a class plus a confidence.',
      body: `<p>A detector returns a list. Every entry in that list says three things: a rectangle, what is inside it, and how sure the model is.</p>
        <p>The rectangle is usually <code>x, y, width, height</code> in pixels, or in fractions of the image so the answer survives a resize. The class is one of the labels the model was trained on. The confidence is a number between 0 and 1.</p>
        <p>Three objects here means three entries. Forty objects means forty entries. The output size is not fixed by the image, it is decided by the model.</p>`,
      try: 'Count the boxes. That list is the entire output of a detector.',
    },
    {
      title: 'Coordinates have to survive a resize',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'Normalised corners keep their meaning when the image changes size.',
      body: `<p>Pixel coordinates are fragile. Train on 920 x 560 frames, then run on 640 x 640 frames, and every number you learned is in the wrong units. The usual fix is to store boxes as fractions of the image, then multiply back at the end.</p>
        <p>Take the car: it sits at <code>x=112, y=396</code> and is <code>326 x 144</code> pixels wide in a 920 x 560 image. Divide everything by the image size and the same box becomes <code>0.122, 0.707, 0.354, 0.257</code>. Those four numbers mean the same thing at any resolution.</p>
        <p>YOLO goes one step further and stores the centre and the size, not the corner. Same box, written as <code>cx=0.299, cy=0.836, w=0.354, h=0.257</code>. Centre form is what the network predicts, because the centre is what belongs to a grid cell.</p>`,
      worked: {
        title: 'One box, three ways of writing it',
        lines: [
          'pixels       x 112  y 396  w 326  h 144',
          'normalised   x 0.122 y 0.707 w 0.354 h 0.257',
          'centre form  cx 0.299 cy 0.836 w 0.354 h 0.257',
          '',
          'back to 640 x 640 pixels:',
          '  x = 0.122 * 640 = 78   w = 0.354 * 640 = 227',
        ],
      },
      exercise: {
        q: `<p>A box is <code>cx=0.5, cy=0.5, w=0.25, h=0.25</code> in a 1024 x 768 image. What is its top-left corner in pixels?</p>`,
        a: `<p>Width in pixels is <code>0.25 * 1024 = 256</code>, height is <code>0.25 * 768 = 192</code>. The centre is at <code>512, 384</code>. So the corner is <code>512 - 128 = 384</code> and <code>384 - 96 = 288</code>, giving <code>x=384, y=288, w=256, h=192</code>.</p>`,
      },
    },
    {
      title: 'What the model hands back',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'A detector output is a list of objects, not an image with drawings on it.',
      body: `<p>The drawing is our job, not the model's. The model produces numbers; someone (usually a few lines of code) turns them into coloured rectangles.</p>
        <p>This matters when things go wrong. If boxes are in the wrong place, the problem is in the numbers. If the picture looks wrong but the numbers are right, the problem is in your drawing code.</p>`,
      code: {
        lang: 'python',
        title: 'the shape of the answer',
        source: `[
    {"box": [112, 396, 326, 144], "class": "car",    "conf": 0.94},
    {"box": [596, 160,  98, 190], "class": "person", "conf": 0.91},
    {"box": [750, 270, 120,  80], "class": "dog",    "conf": 0.83},
]`,
      },
    },
    {
      title: 'Confidence is a probability, not a promise',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'A 0.83 box is right about 83 times out of 100, if the model is honest.',
      body: `<p>Confidence means "the model thinks there is an object of some class inside this box". It is trained to be a probability, so a well-behaved model that outputs 0.83 should be right roughly 83 times in a hundred at that level.</p>
        <p>That last clause is doing a lot of work. Models are often overconfident, especially after fine-tuning on a small dataset, so a box at 0.9 can still be wrong. The number is a ranking, and ranking is what matters: when you filter at 0.25, you are choosing a place on that ranking, not a guarantee.</p>
        <p>Which is why the threshold is a product decision, not a model decision. A safety camera that must not miss a person sets it low and accepts false alarms. A photo app that must not draw a box on a lamppost sets it high and accepts misses.</p>`,
      warn: {
        body: `<p>The classic failure is setting the threshold from habit. Copying <code>conf=0.25</code> from a tutorial into a model trained on 200 images gives you dozens of boxes on an empty wall. Look at the confidence histogram on your own validation set before you pick a number.</p>`,
      },
    },
    {
      title: 'Segmentation goes one level deeper',
      viz: 'task-switcher',
      props: { mode: 'segment' },
      caption: 'A mask is a box with an opinion about every pixel inside it.',
      body: `<p>Instance segmentation asks the detection question and then, for each object, paints the exact pixels that belong to it.</p>
        <p>It is strictly more information than a box, and it costs more: the model has to output a mask, not four numbers. For counting cars in a car park, a box is enough. For measuring a tumour, it is not.</p>
        <p>YOLO has segmentation variants too, built on the same detector. The detection part is the foundation for all of them.</p>`,
      worked: {
        title: 'Cost of the extra detail',
        lines: [
          'detection    1 box   = 4 numbers + 1 class',
          'segmentation 1 mask = 4 + a 160 x 160 mask',
          '',
          'same backbone, same grid, one extra head',
        ],
      },
    },
    {
      title: 'The same network, three heads',
      viz: 'task-switcher',
      props: { mode: 'segment' },
      caption: 'One backbone, three different output heads.',
      body: `<p>Modern detection families are not three separate species. They share a backbone that turns pixels into features, and then attach a head: a classification head, a detection head, a segmentation head.</p>
        <p>That is why the same YOLO repository can train detect, segment, classify and pose models with almost the same command. The part you learn once is the backbone and the grid. The head decides what the numbers at the end mean.</p>`,
      exercise: {
        q: `<p>You need to count how many people are in each of 40,000 frames of security footage. Which head do you use, and why not the more detailed one?</p>`,
        a: `<p>A detection head. You only need a count, which is the length of the box list for the "person" class, and detection is the cheapest of the three. Segmentation would give you exact silhouettes you never use, at several times the compute and annotation cost, and counting from masks is slower than counting boxes.</p>`,
      },
    },
    {
      title: 'Why "one shot" is the whole point',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'One network, one pass, every object at once.',
      body: `<p>Older detectors worked in two stages: first propose a few thousand regions that might contain something, then classify each one. Accurate, but each region is another network call.</p>
        <p>YOLO's bet, in 2015, was that a single network could look at the image once and output every box at the same time. That is the "You Only Look Once" in the name, and it is why the family is fast enough for video.</p>
        <p>The rest of this course is the machinery behind that bet: how the image is divided, what each part predicts, how duplicates are removed, how the model is trained, and how you measure whether it works.</p>`,
      worked: {
        title: 'The arithmetic that made it famous',
        lines: [
          'two-stage: 2,000 region proposals x a CNN each',
          'one-shot : 1 forward pass over the whole image',
          '',
          'YOLOv1 2015: 45 FPS on a Titan X, 63.4 mAP',
          'same year Faster R-CNN: about 7 FPS',
        ],
      },
      try: 'Next: what the network actually sees when we say "image".',
    },
  ],
};
