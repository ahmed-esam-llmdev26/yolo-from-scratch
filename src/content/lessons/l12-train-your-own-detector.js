export default {
  number: 12,
  phase: 4,
  title: 'Train your own detector',
  summary: 'From a folder of images to a model that runs on your phone.',
  minutes: 10,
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
  ],
};
