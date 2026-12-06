export default {
  number: 6,
  phase: 2,
  title: 'IoU and NMS',
  summary: 'How to measure overlap, and how to delete the duplicates a detector produces.',
  minutes: 13,
  steps: [
    {
      title: 'A detector always produces duplicates',
      viz: 'nms',
      props: { threshold: 0.5 },
      caption: 'Seven boxes, three objects.',
      body: `<p>A trained detector does not output three boxes for this scene. It outputs dozens: several boxes around the car, several around the person, several around the dog, plus low-confidence boxes on background.</p>
        <p>That is not a bug. Every cell near an object has learned to predict something similar, and at inference nobody tells the cells to coordinate. Removing duplicates is a separate step, and it needs a way to measure "how much do these two boxes overlap".</p>`,
    },
    {
      title: 'IoU: overlap divided by union',
      viz: 'iou',
      props: {},
      caption: 'Intersection over union, between 0 and 1.',
      body: `<p><strong>Intersection over Union</strong> is exactly what it says: the area the two boxes share, divided by the area they cover together.</p>
        <p>Identical boxes give 1. Boxes that touch at an edge give 0. Everything else is in between. It is scale-free, so a small box and a huge box can still be compared fairly.</p>`,
      try: 'Drag either box. Watch the number change as the overlap grows.',
    },
    {
      title: 'IoU is also how training is judged',
      viz: 'iou',
      props: {},
      caption: 'The same number decides what counts as a correct detection.',
      body: `<p>IoU does double duty. NMS uses it to decide which boxes are duplicates. Evaluation uses it to decide whether a prediction counts as correct: a box is a true positive only if its IoU with a real object is above a threshold.</p>
        <p>That threshold is why you will see <code>mAP@0.5</code> and <code>mAP@0.5:0.95</code>. Same predictions, different definitions of "close enough".</p>`,
    },
    {
      title: 'NMS: keep the best, delete the rest',
      viz: 'nms',
      props: { threshold: 0.5 },
      caption: 'Sort by confidence, keep the top box, suppress its duplicates.',
      body: `<p>Non-Maximum Suppression is a four-line algorithm:</p>
        <ol><li>Sort every box by confidence, highest first.</li><li>Take the top box and keep it.</li><li>Delete every remaining box of the same class whose IoU with it is above a threshold.</li><li>Repeat with the next surviving box.</li></ol>
        <p>No learning, no parameters except the threshold. It is post-processing, and it runs after the network.</p>`,
      try: 'Press Next step and watch the algorithm decide. Then lower the threshold and run it again.',
    },
    {
      title: 'The threshold is a dial',
      viz: 'nms',
      props: { threshold: 0.3 },
      caption: 'Low threshold deletes aggressively. High threshold keeps duplicates.',
      body: `<p>At 0.3, boxes that overlap even a little get deleted: clean output, but two people standing close together may collapse into one detection.</p>
        <p>At 0.7, almost nothing is suppressed: every real object survives, and so do its duplicates. Most detectors ship with 0.45 to 0.5, and crowded scenes often need tuning.</p>`,
    },
    {
      title: 'NMS in code, and the modern alternative',
      viz: 'nms',
      props: { threshold: 0.5 },
      caption: 'Twenty lines you can write yourself.',
      body: `<p>Every framework has it built in, but writing it once makes it stop being magic.</p>
        <p>It is also the step that YOLO26 removed entirely: a one-to-one head learns to produce one prediction per object during training, so inference needs no NMS at all. The trade-off is a slightly lower mAP for a much simpler and faster deployment path.</p>`,
      code: {
        lang: 'python',
        title: 'greedy NMS',
        source: `def nms(boxes, scores, iou_threshold=0.5):
    order = scores.argsort(descending=True)
    keep = []
    while len(order):
        i = order[0]
        keep.append(i)
        rest = order[1:]
        overlaps = [iou(boxes[i], boxes[j]) for j in rest]
        order = rest[[o <= iou_threshold for o in overlaps]]
    return keep`,
      },
    },
    {
      title: 'IoU by hand',
      viz: 'iou',
      props: {},
      caption: 'Intersection over union, with real numbers.',
      body: `<p>IoU is the area the two boxes share, divided by the area they cover together. Both boxes are the same size here, so the arithmetic stays readable.</p>
        <p>It is scale-free: 0.5 means "half as much overlap as possible" whether the boxes are 20 pixels or 2,000. That is exactly why it is used for both suppression and scoring.</p>`,
      worked: {
        title: 'One pair of boxes',
        lines: [
          'A: x 100  y 100  w 200  h 200   area 40,000',
          'B: x 150  y 140  w 200  h 200   area 40,000',
          '',
          'overlap  x 150..300 (150)  y 140..300 (160)',
          'intersection = 150 * 160          = 24,000',
          'union     = 40,000 + 40,000 - 24,000 = 56,000',
          'IoU          = 24,000 / 56,000    = 0.43',
        ],
      },
      exercise: {
        q: `<p>Two identical boxes, but one is shifted by exactly half its width. What is the IoU?</p>`,
        a: `<p>For two 200-wide boxes offset by 100, the overlap is 100 x 200 = 20,000 and the union is 40,000 + 40,000 - 20,000 = 60,000, so IoU is <code>0.33</code>. A 0.5 threshold would keep both boxes as separate detections, which is why crowded scenes need a lower threshold or a smarter matcher.</p>`,
      },
    },
    {
      title: 'What breaks: NMS deleting real objects',
      viz: 'nms',
      props: { threshold: 0.45 },
      caption: 'Suppression cannot tell a duplicate from a neighbour.',
      body: `<p>Greedy NMS only knows geometry. Two people standing shoulder to shoulder produce two boxes that overlap heavily, and if the threshold is low the weaker one is deleted even though it was correct.</p>
        <p>Soft-NMS scores the overlap instead of deleting outright. Class-aware NMS only suppresses within a class, so a "person" box no longer deletes an overlapping "backpack". And YOLO26 removes the problem at the source by training the network to emit one box per object.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>If your model reports high mAP on validation but the demo looks like it is missing people in crowds, the metric is fine and the post-processing is not. Validation mAP is usually computed with the same NMS settings, so it can hide the problem. Compare the count of boxes before and after NMS on a crowded frame.</p>`,
      },
    },
  ],
};
