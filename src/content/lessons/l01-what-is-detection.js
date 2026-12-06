export default {
  number: 1,
  phase: 1,
  title: 'What object detection actually is',
  summary: 'Classification, detection and segmentation are three answers to three different questions.',
  minutes: 7,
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
      title: 'Segmentation goes one level deeper',
      viz: 'task-switcher',
      props: { mode: 'segment' },
      caption: 'A mask is a box with an opinion about every pixel inside it.',
      body: `<p>Instance segmentation asks the detection question and then, for each object, paints the exact pixels that belong to it.</p>
        <p>It is strictly more information than a box, and it costs more: the model has to output a mask, not four numbers. For counting cars in a car park, a box is enough. For measuring a tumour, it is not.</p>
        <p>YOLO has segmentation variants too, built on the same detector. The detection part is the foundation for all of them.</p>`,
    },
    {
      title: 'Why "one shot" is the whole point',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'One network, one pass, every object at once.',
      body: `<p>Older detectors worked in two stages: first propose a few thousand regions that might contain something, then classify each one. Accurate, but each region is another network call.</p>
        <p>YOLO's bet, in 2015, was that a single network could look at the image once and output every box at the same time. That is the "You Only Look Once" in the name, and it is why the family is fast enough for video.</p>
        <p>The rest of this course is the machinery behind that bet: how the image is divided, what each part predicts, how duplicates are removed, how the model is trained, and how you measure whether it works.</p>`,
      try: 'Next: what the network actually sees when we say "image".',
    },
  ],
};
