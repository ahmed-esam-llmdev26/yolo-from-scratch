export default {
  number: 7,
  phase: 2,
  title: 'Anchors and multiple scales',
  summary: 'Prior shapes, why they exist, and how modern YOLO replaced them.',
  minutes: 14,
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
    {
      title: 'The numbers behind three scales',
      viz: 'architecture',
      props: { selected: 'head3' },
      caption: 'Three grids, one image, three object sizes.',
      body: `<p>A 640-pixel input produces feature maps at 80 x 80, 40 x 40 and 20 x 20. Each is responsible for a different size of object: a cell on the fine grid covers 8 pixels of the image, a cell on the coarse grid covers 32.</p>
        <p>That is the whole multi-scale trick. A person 40 pixels tall is a few cells wide on the fine grid, which is workable. On the coarse grid the same person is barely a cell, which is not.</p>`,
      worked: {
        title: 'Cell size per scale',
        lines: [
          'input 640',
          '80x80  stride 8   cell 8 px    small',
          '40x40  stride 16  cell 16 px   medium',
          '20x20  stride 32  cell 32 px   large',
          '',
          'predictions (6400+1600+400) x 3 = 25,200',
        ],
      },
      exercise: {
        q: `<p>Your dataset is aerial imagery where cars are about 12 pixels long. Which scale carries almost all of your detections, and what would you change?</p>`,
        a: `<p>The finest scale, 80 x 80 with stride 8, where a 12-pixel car is still a cell and a half. The practical change is to raise the input resolution (1280 instead of 640 halves the stride in image pixels) or to add a P2 level with stride 4. Both cost compute; nothing else about the architecture needs to change.</p>`,
      },
    },
    {
      title: 'What breaks: anchors that do not fit your data',
      viz: 'anchors',
      props: {},
      caption: 'Anchors are priors, and a bad prior is a bad start.',
      body: `<p>Anchor boxes are nine fixed shapes chosen by clustering the training set. Use COCO anchors on a dataset of tall thin objects and every anchor is the wrong shape, so the network spends its capacity correcting the prior instead of learning.</p>
        <p>The symptom is a model that converges slowly and never reaches the accuracy you expect from the data you have. The fix is either to recompute anchors with k-means on your own labels, or to move to an anchor-free head, which is what YOLOv8 onwards did.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>Anchors also break when you change input resolution without rescaling them. Anchors are defined in pixels at 640; run the same checkpoint at 1280 and the priors are half the size they should be relative to the image, which quietly costs you recall on large objects.</p>`,
      },
    },
    {
      title: 'Anchor-free, in numbers',
      viz: 'encoding',
      props: {},
      caption: 'Four distances instead of an offset from a shape.',
      body: `<p>An anchor-free head predicts how far the object extends from a point, in each direction. No shape prior, no matching threshold, no k-means step. Four numbers per side replace two numbers against an anchor.</p>
        <p>It is the same information in a different parameterisation, and the difference matters in practice: the network no longer has to learn "this is roughly an anchor, adjust it". It learns the box directly.</p>`,
      worked: {
        title: 'A point and four distances',
        lines: [
          'point (col 3, row 5), stride 16 -> (56, 88) px',
          'left 20   top 12   right 34   bottom 40',
          '',
          'x1 = 56 - 20 = 36      y1 = 88 - 12 = 76',
          'x2 = 56 + 34 = 90      y2 = 88 + 40 = 128',
          'box  36, 76, 54 x 52',
        ],
      },
      exercise: {
        q: `<p>Why can an anchor-free head predict a box larger than its own cell, while still being tied to one point?</p>`,
        a: `<p>Because the distances are regressed in pixels, not as fractions of the cell. A point in a coarse grid can predict a box 300 pixels wide if that is what the object needs. The tie is to the object's centre, not to the box's extent, which is exactly the assignment rule anchors were trying to approximate.</p>`,
      },
    },
  ],
};
