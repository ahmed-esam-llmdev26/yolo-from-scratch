export default {
  number: 12,
  phase: 4,
  title: 'Train your own detector',
  summary: 'From a folder of images to a model that runs on your phone.',
  minutes: 14,
  steps: [
    {
      title: 'The five-step recipe',
      viz: 'architecture',
      props: { selected: 'input' },
      caption: 'Collect, label, split, train, evaluate.',
      body: `<p>Every detection project is the same five steps: collect images that look like production, label them, split them, train, evaluate. The model is one line in the middle.</p>
        <p>Budget your time accordingly. Labelling is usually 70% of the work, and it is where most accuracy is won or lost.</p>`,
    },
    {
      title: 'Collect and label',
      viz: 'task-switcher',
      props: { mode: 'detect' },
      caption: 'Boxes tight around the object, one line per object.',
      body: `<p>You need images from the place the model will run: same camera, same lighting, same angles. A model trained on sunny daytime photos will fail at night, and no amount of architecture fixes that.</p>
        <p>Label tightly. A box that includes half the background teaches the model to include half the background. Consistent rules matter more than perfect ones.</p>`,
    },
    {
      title: 'The label format',
      viz: 'encoding',
      props: {},
      caption: 'One text file per image, one line per object.',
      body: `<p>YOLO's format is the simplest in detection: a text file per image, one line per object, with the class index and the box as fractions of the image.</p>
        <p>Fractions, not pixels. That is why the same labels work when you train at 640 and infer at 1280.</p>`,
      code: {
        lang: 'text',
        title: 'labels/frame_0042.txt',
        source: `0 0.463 0.612 0.284 0.371
1 0.712 0.498 0.096 0.244

# class  cx     cy     w      h      (all normalised 0..1)
# 0 = car, 1 = person`,
      },
    },
    {
      title: 'Train',
      viz: 'loss',
      props: {},
      caption: 'Start from a pretrained checkpoint, not from noise.',
      body: `<p>Fine-tuning a pretrained model on a few hundred images works far better than training from scratch, because the backbone already knows what edges and textures look like.</p>
        <p>Ultralytics downloads the checkpoint for you. Twenty epochs is enough to see whether the setup is sane; a hundred is a reasonable first real run.</p>`,
      code: {
        lang: 'bash',
        title: 'end to end',
        source: `pip install ultralytics

# data.yaml points at your folders
# path: dataset
# train: images/train
# val: images/val
# names: {0: car, 1: person}

yolo detect train model=yolo26n.pt data=dataset/data.yaml epochs=100 imgsz=640`,
      },
    },
    {
      title: 'Evaluate, then fix the right thing',
      viz: 'metrics',
      props: { threshold: 0.4 },
      caption: 'Read per-class numbers, not just the average.',
      body: `<p>Look at per-class precision and recall. One weak class is a data problem: too few examples, inconsistent labels, or objects too small at your image size.</p>
        <p>Good boxes but wrong classes? Label errors. Good classes but loose boxes? Localisation weight or resolution. Nothing detected at all? Check the label paths before changing the model.</p>`,
    },
    {
      title: 'Export and run it anywhere',
      viz: 'architecture',
      props: { selected: 'head3' },
      caption: 'ONNX, TFLite, CoreML, TensorRT: same weights, different runtimes.',
      body: `<p>Export converts the trained weights into a format another runtime can execute. ONNX for servers, TFLite for Android, CoreML for iOS, TensorRT for NVIDIA hardware.</p>
        <p>YOLO26 also makes this step simpler: with no NMS in the graph, the exported model's output is already the final list of detections.</p>`,
      code: {
        lang: 'bash',
        title: 'export and infer',
        source: `yolo export model=runs/cars/weights/best.pt format=onnx imgsz=640
yolo predict model=runs/cars/weights/best.pt source=photo.jpg conf=0.4`,
      },
    },
    {
      title: 'How many images do you need',
      viz: 'metrics',
      props: { threshold: 0.4 },
      caption: 'A working starting point, not a law.',
      body: `<p>There is no single right number, but there are useful starting points. A single-class detector on a fixed camera can work with a few hundred labelled images. A ten-class detector in varied conditions wants a few thousand. Below about 150 instances per class, expect the class to be unreliable no matter what the training log says.</p>
        <p>What matters more than the count is the variety: different lighting, angles, backgrounds, and the boring cases that look like your object but are not.</p>`,
      worked: {
        title: 'A realistic budget',
        lines: [
          'instances per class   what to expect',
          '   < 150       unreliable, merge or drop the class',
          '   150 - 500   one scene, one camera',
          '   500 - 2000  generalises across light and angle',
          '   > 2000      diminishing, label hard negatives',
          '',
          'label time at 8 s/box: 2,000 boxes = 4.5 hours',
        ],
      },
      exercise: {
        q: `<p>You have 900 images and four classes. The training log shows three classes at 0.8 mAP and one at 0.15. What do you do first?</p>`,
        a: `<p>Count instances of the weak class before touching the model. If it has under 150 boxes, the class does not have enough evidence to learn, and the answer is more labels or dropping the class. If it has plenty of boxes, look at them: inconsistent labelling on that class is the next most likely cause, and it costs nothing to check.</p>`,
      },
    },
    {
      title: 'What breaks: labels that lie',
      viz: 'encoding',
      props: {},
      caption: 'The most expensive bug is a label that is off by one.',
      body: `<p>Class indices are zero-based. If your label files start at 1 and your YAML lists classes starting at 0, every label points at the wrong class, and the model learns a consistent, wrong mapping.</p>
        <p>The same class of bug covers boxes written as pixels instead of fractions, boxes written as corners instead of centres, and a stray blank line that shifts a file. All of them produce a model that trains and predicts nonsense.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>Before any long training run, render ten random labels back onto their images and look at them. Two minutes of visual check catches nearly every format bug, and the alternative is discovering it after six hours of GPU time.</p>`,
      },
    },
  ],
};
