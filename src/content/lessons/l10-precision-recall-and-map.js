export default {
  number: 10,
  phase: 3,
  title: 'Precision, recall and mAP',
  summary: 'The three numbers every detector paper reports, and what they hide.',
  minutes: 15,
  steps: [
    {
      title: 'Accuracy is the wrong word',
      viz: 'metrics',
      props: { threshold: 0.5 },
      caption: 'Green is a correct detection, red is a mistake.',
      body: `<p>A detector does not answer "is this image correct". It produces a list, and every entry is either a real object found, a real object missed, or a thing that was never there.</p>
        <p>So we count three things: true positives (correct boxes), false positives (boxes on nothing), and false negatives (objects with no box).</p>`,
      try: 'Move the confidence threshold and watch the three counts change.',
    },
    {
      title: 'Precision: how much of what you said was true',
      viz: 'metrics',
      props: { threshold: 0.5 },
      caption: 'Precision punishes false alarms.',
      body: `<p><strong>Precision = TP / (TP + FP)</strong>. Of every box the model produced, how many were real?</p>
        <p>Precision matters when a false alarm costs something: a security camera that pings a guard, an inspection line that stops production.</p>`,
    },
    {
      title: 'Recall: how much of the truth you found',
      viz: 'metrics',
      props: { threshold: 0.5 },
      caption: 'Recall punishes misses.',
      body: `<p><strong>Recall = TP / (TP + FN)</strong>. Of every real object, how many did the model find?</p>
        <p>Recall matters when a miss costs something: a defect that reaches a customer, a pedestrian the car did not see. Raising the threshold trades recall for precision, and lowering it does the reverse.</p>`,
    },
    {
      title: 'The curve, not the point',
      viz: 'metrics',
      props: { threshold: 0.3 },
      caption: 'Every threshold gives one point on this curve.',
      body: `<p>One threshold gives one precision and one recall. Sweep the threshold from 0 to 1 and you get a curve: as you demand more confidence, precision rises and recall falls.</p>
        <p>A good detector's curve stays high and to the right. A bad one collapses immediately: it only gets precision by refusing to detect anything.</p>`,
    },
    {
      title: 'AP is the area under that curve',
      viz: 'metrics',
      props: { threshold: 0.5 },
      caption: 'One number for the whole curve.',
      body: `<p>Average Precision is the area under the precision-recall curve, computed per class. <strong>mAP</strong> is the mean of those areas across all classes.</p>
        <p>Because it averages over thresholds, AP rewards a model that is good everywhere, not one tuned to a single operating point. That is why papers report it instead of precision at one threshold.</p>`,
      code: {
        lang: 'python',
        title: 'reading a validation report',
        source: `Class      Images  Instances  P      R      mAP50  mAP50-95
all         500      1324     0.812  0.744   0.791   0.523
car         500       610      0.902  0.861   0.889   0.641
person      500       498      0.771  0.702   0.742   0.438
dog         500       216      0.763  0.669   0.741   0.489`,
      },
    },
    {
      title: 'mAP@0.5 is not mAP@0.5:0.95',
      viz: 'metrics',
      props: { threshold: 0.5 },
      caption: 'Two very different exams.',
      body: `<p><code>mAP50</code> counts a detection as correct if its IoU with the truth is above 0.5. <code>mAP50-95</code> averages the score over ten IoU thresholds from 0.5 to 0.95, so a box must be tight, not just roughly right.</p>
        <p>COCO reports 0.5:0.95 as the headline number because 0.5 is forgiving enough to hide sloppy localisation. When someone quotes a mAP without saying which, the honest answer is "which one?".</p>`,
    },
    {
      title: 'Precision and recall by hand',
      viz: 'metrics',
      props: { threshold: 0.5 },
      caption: 'Twenty predictions, four numbers, two ratios.',
      body: `<p>Here is a concrete validation pass on a dataset with ten real objects. The model returned twelve boxes: nine correct, three false alarms, and it missed one object.</p>
        <p>Precision asks "of the boxes I drew, how many were right". Recall asks "of the objects that exist, how many did I find". They pull against each other: lower the confidence threshold and recall rises while precision falls.</p>`,
      worked: {
        title: 'One pass, ten objects',
        lines: [
          'true objects      10',
          'boxes returned    12',
          'correct (TP)       9',
          'false alarms (FP)  3',
          'missed (FN)        1',
          '',
          'precision = 9 / 12 = 0.75',
          'recall    = 9 / 10 = 0.90',
          'F1        = 2*0.75*0.90 / (0.75+0.90) = 0.82',
        ],
      },
      exercise: {
        q: `<p>Same dataset, but you raise the confidence threshold and the model now returns 8 boxes, all correct. What are precision and recall, and which is the better model?</p>`,
        a: `<p>Precision is <code>8 / 8 = 1.00</code> and recall is <code>8 / 10 = 0.80</code>. Neither is "better": one is tuned for not crying wolf, the other for not missing things. That is exactly why AP integrates over all thresholds instead of picking one, so the comparison does not depend on where you set the dial.</p>`,
      },
    },
    {
      title: 'What breaks: a great mAP on useless data',
      viz: 'metrics',
      props: { threshold: 0.3 },
      caption: 'Metrics describe the dataset as much as the model.',
      body: `<p>A model that scores 0.85 mAP on a balanced, clean validation set can score 0.4 in production. The usual causes are not the model: a different camera, a different time of day, or a class that was rare in training.</p>
        <p>So read the per-class table, not the headline. One class at 0.2 and the rest at 0.85 averages to a respectable number that hides a broken feature.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>If one class has a mAP of exactly zero, the class index in your label files does not match the class list in your YAML. The model is being taught that class N means one thing and told at evaluation that it means another. Check the ordering before you retrain for another hundred epochs.</p>`,
      },
    },
  ],
};
