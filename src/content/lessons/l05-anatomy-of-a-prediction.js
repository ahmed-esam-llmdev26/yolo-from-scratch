export default {
  number: 5,
  phase: 2,
  title: 'Anatomy of a prediction',
  summary: 'The five numbers in every box, and what each one really means.',
  minutes: 14,
  steps: [
    {
      title: 'Five numbers and a class',
      viz: 'encoding',
      props: {},
      caption: 'One box: centre, size, confidence, class.',
      body: `<p>A YOLO prediction for one box is a short vector: <code>cx, cy, w, h, confidence</code>, followed by one probability per class.</p>
        <p>Four of those numbers describe geometry, one describes existence, and the rest describe identity. Once you can read this vector, you can read any YOLO output from any version.</p>`,
      try: 'Drag the sliders and watch the box and the numbers move together.',
    },
    {
      title: 'cx and cy are offsets inside the cell',
      viz: 'encoding',
      props: { box: { cx: 0.255, cy: 0.779, w: 0.359, h: 0.264 } },
      caption: 'The centre is stored relative to the cell, not the image.',
      body: `<p>The centre is not stored in pixels. It is stored as two numbers between 0 and 1, relative to the responsible cell: <code>tx</code> is how far across the cell, <code>ty</code> how far down.</p>
        <p>This is deliberate. The network predicts a small offset inside a known cell, which is an easier thing to learn than an absolute coordinate, and it keeps the numbers in a stable range whatever the image size.</p>`,
    },
    {
      title: 'w and h are relative to the image',
      viz: 'encoding',
      props: { box: { cx: 0.5, cy: 0.5, w: 0.5, h: 0.4, conf: 0.86 } },
      caption: 'Size is normalised, so the same model works at any resolution.',
      body: `<p>Width and height are fractions of the whole image. A box half the width of the frame has <code>w = 0.5</code>, whether the image is 640 pixels wide or 1920.</p>
        <p>Older versions predicted the size relative to an anchor box instead, and modern versions predict a distance from the cell to each side of the box. Different encodings, same four geometric facts.</p>`,
    },
    {
      title: 'Confidence is not a class score',
      viz: 'encoding',
      props: { box: { conf: 0.4 } },
      caption: 'Confidence answers "is there an object here at all?".',
      body: `<p>Confidence is the model's estimate that the box contains an object, times how well the box fits it. It is trained to be 1 when a real object is there and 0 when the cell is empty.</p>
        <p>This is why empty parts of an image matter so much in training: most cells are background, and the model has to learn to say so confidently. Without that, every cell would shout a box.</p>`,
      try: 'Drop confidence to 0.2 and look at the number in the box label. That is what a low-confidence prediction looks like.',
    },
    {
      title: 'Classes are independent',
      viz: 'encoding',
      props: { box: { conf: 0.86 } },
      caption: 'One probability per class, not a competition.',
      body: `<p>YOLOv3 onward uses a sigmoid per class rather than a softmax across classes. That means an object can be "person 0.9" and "rider 0.8" at the same time, which is correct: a rider is a person.</p>
        <p>At inference you usually take the highest class, or every class above a threshold if you want multiple labels per box.</p>`,
    },
    {
      title: 'The vector, in code',
      viz: 'encoding',
      props: {},
      caption: 'Everything a detector says about one object.',
      body: `<p>Put together, one prediction is <code>[tx, ty, tw, th, conf, p1, p2, ... pC]</code>. With 80 COCO classes that is 85 numbers per box.</p>
        <p>Modern heads output 84 numbers instead: four for the box and 80 class scores, with objectness folded into the class score. When you read a YOLOv8 or YOLO26 output tensor, that is the layout you are looking at.</p>`,
      code: {
        lang: 'python',
        title: 'decoding one prediction',
        source: `tx, ty, tw, th, conf = pred[:5]
probs = pred[5:]

col, row = 3, 2
cx = (col + tx) / 7 * image_w
cy = (row + ty) / 7 * image_h
w  = tw * image_w
h  = th * image_h

x1 = cx - w / 2
y1 = cy - h / 2
cls = probs.argmax()`,
      },
    },
    {
      title: 'The decode arithmetic, end to end',
      viz: 'encoding',
      props: { box: { cx: 0.32, cy: 0.68, w: 0.28, h: 0.22, conf: 0.88 } },
      caption: 'Four network numbers become four pixel numbers.',
      body: `<p>The network does not output pixels. It outputs small offsets, and decoding turns them into a box. For a 7 x 7 grid over a 640-pixel image, cell (2, 4) with <code>tx=0.24, ty=0.76, tw=0.28, th=0.22</code> decodes like this.</p>
        <p>The centre lands inside cell (2, 4) because the cell index is added to the offset, then divided by the grid size. Width and height are fractions of the whole image, so they need no cell at all. That asymmetry is the single most confusing part of YOLO's encoding, and it is worth reading twice.</p>`,
      worked: {
        title: 'Decoding one box',
        lines: [
          'grid 7x7, image 640, cell (col 2, row 4)',
          'tx 0.24  ty 0.76  tw 0.28  th 0.22',
          '',
          'cx = (2 + 0.24) / 7 * 640 = 204.8',
          'cy = (4 + 0.76) / 7 * 640 = 435.2',
          'w  = 0.28 * 640          = 179.2',
          'h  = 0.22 * 640          = 140.8',
          '',
          'corner: x 115.2  y 364.8  w 179.2  h 140.8',
        ],
      },
      exercise: {
        q: `<p>Same grid and image, cell (6, 0), <code>tx=0.5, ty=0.5, tw=0.1, th=0.1</code>. Where is the box, and can it extend outside its own cell?</p>`,
        a: `<p>Centre is <code>(6.5 / 7 * 640, 0.5 / 7 * 640) = (594.3, 45.7)</code>, size is <code>64 x 64</code>, so the box runs from <code>x=562.3, y=13.7</code>. It fits inside its cell this time, but nothing forces that: a cell at the top edge with a large <code>th</code> will happily predict a box that hangs off the image. Clipping happens at the end, in your post-processing, not inside the model.</p>`,
      },
    },
    {
      title: 'What breaks: boxes that escape their cell',
      viz: 'encoding',
      props: { box: { cx: 0.5, cy: 0.5, w: 0.6, h: 0.5, conf: 0.7 } },
      caption: 'A cell can predict a box much larger than itself.',
      body: `<p>Because width and height are fractions of the whole image, a prediction from one small cell can cover half the frame. That is a feature: a 20 x 20 grid could never cover a bus otherwise.</p>
        <p>It is also a trap when you write your own loss. The box loss is computed on the decoded box, not on the raw numbers, so a small error in <code>tw</code> is a large error in pixels for big boxes and a tiny one for small boxes. That is why YOLO compares <code>sqrt(w)</code> and <code>sqrt(h)</code> in the original loss, and why later versions switch to CIoU, which handles the same problem more gracefully.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>If your model trains but every predicted box is enormous, check whether you are decoding with the grid size in the wrong place. Using <code>tw</code> as a fraction of the cell rather than the image makes every box 7 times too small on a 7 x 7 grid, and the loss will fight the labels forever.</p>`,
      },
    },
  ],
};
