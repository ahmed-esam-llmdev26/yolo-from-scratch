export default {
  number: 4,
  phase: 2,
  title: 'The grid: divide and conquer',
  summary: 'Why YOLO chops the image into cells, and how a cell knows which object is its job.',
  minutes: 13,
  steps: [
    {
      title: 'Divide the image into cells',
      viz: 'grid',
      props: { s: 7 },
      caption: 'A 7 x 7 grid over the same street scene.',
      body: `<p>Instead of scanning the image with windows, YOLO's first version laid a <strong>7 x 7 grid</strong> over it and asked every cell to answer the same question: is there an object centred in me, and what does it look like?</p>
        <p>The grid is not drawn on the photo. It is the shape of the final feature map: 7 by 7 cells, each holding a prediction vector. The picture is just how we visualise it.</p>`,
      try: 'Move the slider to change the grid size. Watch which cells light up.',
    },
    {
      title: 'One owner per object',
      viz: 'grid',
      props: { s: 7 },
      caption: 'The cell containing the object centre is responsible for it.',
      body: `<p>Every object gets exactly one responsible cell: the one its <strong>centre point</strong> falls into. Not the cell with the most overlap, not every cell that touches the box. The centre.</p>
        <p>That single rule is what makes the output unambiguous. The car's centre is in one cell, so exactly one cell is trained to predict the car. The other cells around it are trained to say "nothing here", even though the car's box covers them.</p>`,
      try: 'Hover the cells around the car. Most of them see car pixels and still predict nothing.',
    },
    {
      title: 'Why the centre and not the overlap',
      viz: 'grid',
      props: { s: 7 },
      caption: 'Two boxes, two centres, two owners.',
      body: `<p>If ownership were decided by overlap, a large object would claim many cells and a small one might claim none. The centre rule gives every object exactly one owner, no matter its size.</p>
        <p>The cost shows up in crowds. Two people standing shoulder to shoulder can have their centres in the same cell, and then one cell has to predict both. Early YOLO handled this with a fixed number of boxes per cell, and it is still the weakest case for the whole family.</p>`,
    },
    {
      title: 'Coarse grid, fine grid',
      viz: 'grid',
      props: { s: 16 },
      caption: 'A finer grid means more cells and smaller objects per cell.',
      body: `<p>A 7 x 7 grid gives 49 cells. Each cell covers a seventh of the image, which is enormous: a person standing far away might be smaller than one cell.</p>
        <p>Modern YOLO uses three grids at once: 80 x 80, 40 x 40 and 20 x 20 over a 640-pixel image. Small objects get the fine grid, large objects the coarse one. That is the multi-scale idea, and it is the subject of lesson 7.</p>`,
      try: 'Set the slider to 3, then to 16, and watch the size of a cell relative to the person.',
    },
    {
      title: 'What one cell outputs',
      viz: 'grid',
      props: { s: 7 },
      caption: 'Each cell holds a small vector, not an image.',
      body: `<p>In the original YOLO, each cell predicted <strong>two boxes</strong> and <strong>20 class probabilities</strong>. Each box had five numbers: x, y, width, height and confidence. So one cell held 2 x 5 + 20 = <strong>30 numbers</strong>.</p>
        <p>The whole 7 x 7 grid therefore produced 7 x 7 x 30 = 1,470 numbers per image. That is the entire detection output of the model: a small tensor, decoded into boxes.</p>`,
      code: {
        lang: 'python',
        title: 'the output tensor of YOLOv1',
        source: `# 7 x 7 cells, 2 boxes per cell, 20 VOC classes
output = model(image)          # shape: (1, 1470)
output = output.view(7, 7, 30) # (rows, cols, 2 * 5 + 20)

cell = output[3, 2]
box1 = cell[0:5]    # x, y, w, h, confidence
box2 = cell[5:10]
classes = cell[10:] # 20 probabilities`,
      },
    },
    {
      title: 'The grid is a promise',
      viz: 'grid',
      props: { s: 10 },
      caption: 'Every cell answers, every step of training.',
      body: `<p>Once you accept the grid, everything else follows. The model always outputs the same number of predictions, whether the image has one object or none. Training compares every cell's answer to the truth. Inference reads the same tensor back.</p>
        <p>It also explains the failure modes you will meet later: two objects in one cell, an object split across a boundary, a tiny object smaller than a cell. None of them are bugs. They are consequences of the grid, and each one was fixed by a later version.</p>`,
    },
    {
      title: 'Two objects in one cell',
      viz: 'grid',
      props: { s: 7 },
      caption: 'A cell with two centres can only answer once.',
      body: `<p>The grid rule is "the cell containing the centre owns the object". When two objects share a cell, both are owned by it, and the cell has to choose. In YOLOv1 it could only be right about one, and the other object became a training error the model could never remove.</p>
        <p>This is not a rare edge case. On a coarse grid it happens constantly: a crowd, a table of cups, a shelf of boxes. The fixes came in stages. More boxes per cell gave the cell more answers. Finer grids gave objects smaller cells to share. Anchor boxes gave each prediction a different shape to specialise in.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>Symptoms of cell collision in a trained model: recall that plateaus no matter how long you train, and misses that cluster where objects are close together. Before blaming the model, draw the grid over a few failing images. If the misses are in shared cells, the ceiling is architectural.</p>`,
      },
    },
    {
      title: 'Count the predictions',
      viz: 'grid',
      props: { s: 13 },
      caption: 'Grid size times boxes times classes is the whole output.',
      body: `<p>The output tensor is fully determined by three choices: grid size, boxes per cell, and number of classes. Change any of them and the tensor changes shape, which is why a checkpoint only loads into the architecture it was trained with.</p>
        <p>Later versions stack three grids, so the total is the sum over scales. A 640-pixel YOLOv5s with 80 classes outputs 3 x (80 x 80 + 40 x 40 + 20 x 20) x 3 x 85 numbers: 25,500 predictions per image, of which almost all are background.</p>`,
      worked: {
        title: 'From grid to tensor',
        lines: [
          'YOLOv1   7x7  x 2 boxes x (5+20)  = 1,470',
          'YOLOv3  13x13 x 3 boxes x (5+80)  = 43,095',
          'YOLOv5  3 scales, 3 boxes, 85     = 25,500',
          '',
          'always: cells x boxes x per-box numbers',
        ],
      },
      exercise: {
        q: `<p>A model uses one 20 x 20 grid, 3 boxes per cell and 5 classes, with the modern layout of 4 box numbers plus one score per class. How many predictions per image, and how many numbers in the output tensor?</p>`,
        a: `<p>Predictions are <code>20 * 20 * 3 = 1,200</code>. Each prediction holds <code>4 + 5 = 9</code> numbers, so the tensor is <code>1,200 * 9 = 10,800</code> numbers, or <code>20 x 20 x 27</code> before flattening. Compare that with the number of real objects in the image, usually under twenty: that gap is the class imbalance every detector has to survive.</p>`,
      },
    },
  ],
};
