export default {
  number: 7,
  phase: 2,
  title: 'Anchors and multiple scales',
  summary: 'Prior shapes, why they exist, and how modern YOLO replaced them.',
  minutes: 9,
  steps: [
    {
      title: 'The problem with predicting any box',
      viz: 'anchors',
      props: {},
      caption: 'Real objects cluster into a few shapes.',
      body: `<p>If a cell has to invent a box from nothing, it starts with no idea what objects look like. Early training is wasted predicting 400-pixel-tall dogs and 12-pixel-wide cars.</p>
        <p>Anchors fix that by giving the model a small set of <strong>prior shapes</strong> to start from. Each point here is a real ground-truth box, plotted by its width and height. Notice they are not spread evenly: objects come in a few recurring proportions.</p>`,
      try: 'Press Iterate k-means a few times and watch three anchors settle into the clusters.',
    },
    {
      title: 'Anchors are learned priors',
      viz: 'anchors',
      props: {},
      caption: 'Three anchors cover most of the dataset.',
      body: `<p>YOLOv2 introduced anchors: each cell predicts offsets from a fixed set of boxes instead of absolute sizes. With three anchors per cell, the model only has to learn "a bit wider than anchor 2, shifted up", which is a much smaller problem.</p>
        <p>The anchors themselves are not learned by gradient descent. They are computed once, from the training set, with k-means on box shapes.</p>`,
    },
    {
      title: 'Matching a box to its anchor',
      viz: 'anchors',
      props: {},
      caption: 'The anchor with the best IoU takes responsibility.',
      body: `<p>During training every ground-truth box is matched to the anchor with the highest IoU. That anchor, in that cell, is the one trained to predict the box. The others are pushed toward zero confidence.</p>
        <p>This is the same "one owner" idea as the grid, one level deeper: cell chooses the location, anchor chooses the shape.</p>`,
    },
    {
      title: 'Three scales, three jobs',
      viz: 'architecture',
      props: { selected: 'head3' },
      caption: 'Fine grids find small things, coarse grids find big ones.',
      body: `<p>YOLOv3 added a second idea on top: predict at three resolutions at once. An 80 x 80 head sees small objects, a 20 x 20 head sees large ones, and each gets its own anchors.</p>
        <p>That is what the neck is for. It mixes the deep, semantic maps with the shallow, detailed ones so every head has both context and resolution.</p>`,
      try: 'Click each head in the diagram and compare the tensor shapes.',
    },
    {
      title: 'Anchor-free: the modern answer',
      viz: 'encoding',
      props: {},
      caption: 'YOLOv8 onwards predicts distances from a point, not offsets from a shape.',
      body: `<p>Anchors work, but they are extra hyperparameters, they are dataset-specific, and they make the head bigger. YOLOv8 dropped them: each cell predicts the distance from its point to the four sides of the box.</p>
        <p>Anchor-free heads are simpler to train and to export, and they removed a whole class of bugs ("my anchors do not match my data"). YOLO26 keeps this design.</p>`,
      code: {
        lang: 'python',
        title: 'anchor boxes from k-means',
        source: `from ultralytics.data.utils import kpt_bbox  # or any k-means

boxes = load_ground_truth("dataset/labels")   # (w, h) per box
anchors = kmeans(boxes, k=9)                   # 9 shapes for 3 scales

# anchors for COCO, in pixels at 640:
# small : (10,13) (16,30) (33,23)
# medium: (30,61) (62,45) (59,119)
# large : (116,90) (156,198) (373,326)`,
      },
    },
  ],
};
