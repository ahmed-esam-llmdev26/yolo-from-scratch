export default {
  number: 8,
  phase: 3,
  title: 'The loss: how YOLO learns',
  summary: 'Three kinds of error, one number to minimise.',
  minutes: 8,
  steps: [
    {
      title: 'Learning is just lowering a number',
      viz: 'loss',
      props: {},
      caption: 'A prediction that is wrong in three ways.',
      body: `<p>Training a detector means comparing what it said to what it should have said, turning the difference into a single number, and nudging every weight in the direction that makes that number smaller.</p>
        <p>The prediction above is wrong three times over: the box is in the wrong place, it is the wrong size, and the model is only 62% sure there is an object at all. Each mistake becomes a term in the loss.</p>`,
      try: 'Press Train one step a few times and watch the box snap onto the truth.',
    },
    {
      title: 'Three terms',
      viz: 'loss',
      props: {},
      caption: 'Box, objectness, class.',
      body: `<p><strong>Localisation loss</strong> measures how far the predicted box is from the real one, usually as <code>1 - IoU</code> or a smooth variant. It only applies to cells that own an object.</p>
        <p><strong>Objectness loss</strong> teaches every cell whether it contains an object. This one applies everywhere, and most cells are negative examples.</p>
        <p><strong>Classification loss</strong> compares the class scores to the true label, again only where there is an object.</p>`,
    },
    {
      title: 'The weights are the opinion',
      viz: 'loss',
      props: {},
      caption: 'A five-times multiplier says "boxes matter more than labels".',
      body: `<p>The total is a weighted sum: <code>5 * box + 1 * objectness + 1 * class</code> in the original YOLO. The numbers are not sacred, they are a statement of priorities.</p>
        <p>Weight localisation too low and you get accurate labels on sloppy boxes. Weight it too high and the model becomes conservative, predicting only boxes it is sure about. Modern versions tune these weights, and YOLO26 goes further with progressive loss balancing during training.</p>`,
    },
    {
      title: 'Who is responsible: label assignment',
      viz: 'grid',
      props: { s: 7 },
      caption: 'Before you can compute a loss, you must decide which cell owes an answer.',
      body: `<p>The loss only makes sense once you know which predictions should have been right. In YOLOv1 that was the centre rule. Later versions used anchors and IoU thresholds. YOLOv8 introduced a task-aligned assigner that scores candidates by both classification and localisation quality.</p>
        <p>Label assignment is one of the least visible and most important parts of a detector. When training does not converge, the assignment is often why.</p>`,
    },
    {
      title: 'The loss you will actually see',
      viz: 'loss',
      props: {},
      caption: 'Three curves in the training log, not one.',
      body: `<p>Frameworks report the terms separately, because a single number hides which part is failing. Box loss falling while class loss stays flat means the model finds objects but cannot name them: usually a data problem, not an architecture one.</p>`,
      code: {
        lang: 'python',
        title: 'the loss terms in an Ultralytics log',
        source: `Epoch 12/100  box_loss 1.284  cls_loss 0.812  dfl_loss 1.041
              |  precision 0.71  recall 0.64  mAP50 0.68  mAP50-95 0.44

# box_loss  : how far the boxes are from the truth
# cls_loss  : how wrong the class scores are
# dfl_loss  : how sharp the box edges are (YOLOv8 onwards)`,
      },
    },
  ],
};
