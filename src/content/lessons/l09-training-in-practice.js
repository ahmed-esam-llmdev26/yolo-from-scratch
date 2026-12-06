export default {
  number: 9,
  phase: 3,
  title: 'Training in practice',
  summary: 'Data, augmentation, splits, and the numbers that tell you it is working.',
  minutes: 15,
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
    {
      title: 'Augmentation, with the numbers',
      viz: 'augment',
      props: {},
      caption: 'What augmentation buys, and what it costs.',
      body: `<p>Augmentation is not free data, it is a prior: "the object can appear flipped, cropped, darker". Applied well, it turns 2,000 images into an effectively larger training set. Applied badly, it teaches the model things that are not true.</p>
        <p>The rule is simple. If the transformation preserves the label, use it. A horizontal flip preserves "car". It does not preserve "left indicator on". A vertical flip is fine for aerial imagery and wrong for street scenes, where cars do not drive on their roofs.</p>`,
      worked: {
        title: 'How much data you actually have',
        lines: [
          '2,000 labelled images',
          'flip + jitter + crop  ->  up to 8 variants each',
          '',
          'variants of one image are not independent',
          'the real gain is closer to x2 or x3, not x8',
        ],
      },
      exercise: {
        q: `<p>You are detecting road signs. Which of these augmentations are safe: horizontal flip, vertical flip, rotation by 15 degrees, colour jitter?</p>`,
        a: `<p>Horizontal flip is not safe: a "no entry" sign is a different, wrong sign when mirrored, and the model will learn the wrong shape. Vertical flip and rotation are also unsafe for the same reason, because the text and symbols are no longer valid. Colour jitter is safe and useful, since lighting changes constantly in the real world. For signs, the good augmentations are brightness, contrast, blur and small perspective changes that keep the symbol readable.</p>`,
      },
    },
    {
      title: 'What breaks: the split that lies',
      viz: 'augment',
      props: {},
      caption: 'The most common reason a model looks better than it is.',
      body: `<p>If frames from the same video, or photos of the same object from the same session, appear in both train and validation, your metrics measure memorisation. The model has seen that scene before.</p>
        <p>The fix is to split by source: by video, by location, by day, by camera. Then check the two sets share no near-duplicates, which you can do with a perceptual hash in a few lines of code.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>The symptom is a validation mAP above 0.95 on a task where everyone else reports 0.7. That is not a good model, it is a leak. Before celebrating, look at five random validation images and ask whether you have seen them in training.</p>`,
      },
    },
    {
      title: 'Learning rate and batch size',
      viz: 'loss',
      props: {},
      caption: 'The two dials that decide whether training works at all.',
      body: `<p>Learning rate is how far each step moves the weights. Too high and the loss jumps around or goes to NaN. Too low and a hundred epochs get you nowhere. Batch size is how many images the gradient is averaged over.</p>
        <p>They are linked: a larger batch gives a smoother gradient, which usually tolerates a higher learning rate. The practical starting point for fine-tuning a pretrained detector is a small learning rate, around 0.001 to 0.01, with a schedule that reduces it near the end.</p>`,
      worked: {
        title: 'Symptoms and what they mean',
        lines: [
          'loss NaN in 10 steps      lr too high, or inputs not normalised',
          'loss flat for 20 epochs   lr too low, or labels not loading',
          'loss falls then spikes    lr too high late, add warmup/decay',
          'train falls, val rises    overfitting, stop earlier',
        ],
      },
      exercise: {
        q: `<p>Your loss falls smoothly for 30 epochs and then jumps to NaN. What do you change, and what do you not change?</p>`,
        a: `<p>Change the schedule, not the architecture: add a warmup, lower the peak learning rate, or add gradient clipping. A jump after steady progress is usually a step that overshot once the easy gains were gone. Do not rebuild the dataset or change the model at this point, because nothing about the earlier 30 epochs suggests a data problem.</p>`,
      },
    },
  ],
};
