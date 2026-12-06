export default {
  number: 5,
  phase: 2,
  title: 'Anatomy of a prediction',
  summary: 'The five numbers in every box, and what each one really means.',
  minutes: 8,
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
  ],
};
