export default {
  number: 9,
  phase: 3,
  title: 'Training in practice',
  summary: 'Data, augmentation, splits, and the numbers that tell you it is working.',
  minutes: 9,
  steps: [
    {
      title: 'The data decides the ceiling',
      viz: 'augment',
      props: {},
      caption: 'A detector can only learn what your labels show it.',
      body: `<p>Architecture sets the ceiling; data decides whether you reach it. A few hundred clean images beat a few thousand sloppy ones, and a class with 12 examples will be bad no matter which model you pick.</p>
        <p>Before touching hyperparameters, count your labels per class. If one class has ten times fewer examples than another, the model will learn to ignore it.</p>`,
    },
    {
      title: 'Augmentation is free data',
      viz: 'augment',
      props: {},
      caption: 'Flip, crop, jitter, mosaic: same image, new sample.',
      body: `<p>Augmentation creates variations the model should be invariant to. A car is still a car flipped, slightly darker, or cropped. Training on those variations makes the model stop relying on accidental details.</p>
        <p>The rule: if a human still sees the object, the augmentation is fair. Flip a photo of text and it stops being the same task, which is why flips are risky for some datasets.</p>`,
      try: 'Toggle the four augmentations and check that the label would still be correct after each one.',
    },
    {
      title: 'Splits, and the leak that ruins everything',
      viz: 'augment',
      props: {},
      caption: 'Train, validation, test: three different jobs.',
      body: `<p><strong>Train</strong> is what the model learns from. <strong>Validation</strong> is what you watch to decide when to stop and which checkpoint to keep. <strong>Test</strong> is what you touch once, at the end.</p>
        <p>The classic mistake is near-duplicate frames from the same video landing in both train and validation. The model memorises the scene and your metrics look great until real data arrives. Split by source, not by frame.</p>`,
    },
    {
      title: 'Reading the curves',
      viz: 'loss',
      props: {},
      caption: 'Two curves, two different failures.',
      body: `<p>Training loss falling while validation loss rises is overfitting: the model is memorising. Both flat from the start is underfitting: the learning rate is wrong, the labels are wrong, or the model is too small.</p>
        <p>Validation metrics that bounce around by several points mean the validation set is too small to trust. Fix the measurement before you fix the model.</p>`,
    },
    {
      title: 'A real training command',
      viz: 'loss',
      props: {},
      caption: 'One command, a hundred epochs, a folder of weights.',
      body: `<p>With Ultralytics, training is a command and a YAML file that points at your data. Everything else has a default that is good enough to start.</p>
        <p>Start small: 50 epochs, image size 640, batch size as large as your GPU allows. Look at the curves before changing anything.</p>`,
      code: {
        lang: 'bash',
        title: 'training a detector on your own data',
        source: `yolo detect train \\
  model=yolo26n.pt \\
  data=dataset/data.yaml \\
  epochs=100 \\
  imgsz=640 \\
  batch=16 \\
  patience=20 \\
  project=runs name=cars`,
      },
    },
  ],
};
