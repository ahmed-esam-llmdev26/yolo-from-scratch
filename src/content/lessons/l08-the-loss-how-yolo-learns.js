export default {
  number: 8,
  phase: 3,
  title: 'The loss: how YOLO learns',
  summary: 'Three kinds of error, one number to minimise.',
  minutes: 15,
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
    {
      title: 'The loss with real numbers',
      viz: 'loss',
      props: {},
      caption: 'One prediction, three terms, one total.',
      body: `<p>Take a single prediction that overlaps the truth with IoU 0.34, predicts objectness 0.62 and puts 0.71 on the right class. That is a bad but not hopeless box, and the loss says exactly how bad.</p>
        <p>Notice the shape of each term. The box term is <code>5 * (1 - IoU)</code>, so it is linear in overlap. The other two are squared errors, so a small miss costs almost nothing and a large one costs a lot. Those curves are choices, not laws: later versions use CIoU for the box term and binary cross-entropy for the other two.</p>`,
      worked: {
        title: 'One prediction, worked through',
        lines: [
          'IoU 0.34   obj 0.62   p(class) 0.71',
          '',
          'box       5 * (1 - 0.34)      = 3.30',
          'objectness (1 - 0.62)^2       = 0.144',
          'class      (1 - 0.71)^2       = 0.084',
          'total     3.30 + 0.144 + 0.084 = 3.53',
          '',
          'after one good step: IoU 0.71 -> box 1.45',
        ],
      },
      exercise: {
        q: `<p>The same prediction but with IoU 0.9 instead of 0.34. What is the total, and which term now dominates?</p>`,
        a: `<p>Box becomes <code>5 * 0.1 = 0.5</code>, so the total is <code>0.5 + 0.144 + 0.084 = 0.73</code>. The box term still dominates, but only just: once localisation is good, the objectness and class errors become the useful signal, which is exactly the behaviour you want from a loss. A term that keeps dominating after it is solved starves the others.</p>`,
      },
    },
    {
      title: 'What breaks: the model that predicts nothing',
      viz: 'grid',
      props: { s: 7 },
      caption: 'Background is 99% of every image.',
      body: `<p>Most cells contain nothing. If every cell contributes equally to the loss, "predict background everywhere" is a very good strategy: it gets 99% of the cells right and learns nothing useful.</p>
        <p>Every detector has a mechanism against this. YOLOv1 gave the confidence term a different weight for cells that contain an object. RetinaNet used focal loss to down-weight easy negatives. Modern YOLO uses the assigner to only train the top candidates per object.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>The tell-tale log: objectness loss falls smoothly to near zero within a few epochs while box loss never moves. The model has learned "nothing here" and stopped. Do not lower the learning rate. Check that the labels actually loaded (print one batch's targets), and that the class count in your YAML matches the labels.</p>`,
      },
    },
    {
      title: 'Why IoU is a poor loss on its own',
      viz: 'iou',
      props: {},
      caption: 'No overlap means no gradient.',
      body: `<p>IoU is a fine metric and a bad loss on its own. If two boxes do not overlap at all, IoU is zero, and zero is flat: there is no direction in which to move the box to make it better. A prediction that is a mile off and one that is a pixel off get the same loss.</p>
        <p>Generalised IoU fixes it by adding the smallest enclosing box, so a non-overlapping prediction still gets a gradient pointing it toward the truth. CIoU adds aspect ratio. That is why the modern box loss is a small essay in geometry rather than one subtraction.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>A model that trains with a flat box loss and never improves localisation is often a plain-IoU loss with a bad initialisation: most predictions start with no overlap, so most of the gradient is zero. Initialise boxes near the dataset mean size, or use a GIoU-style loss, and the curve starts moving.</p>`,
      },
    },
  ],
};
