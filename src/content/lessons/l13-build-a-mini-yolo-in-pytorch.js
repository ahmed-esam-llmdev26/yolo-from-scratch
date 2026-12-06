export default {
  number: 13,
  phase: 4,
  title: 'Build a mini-YOLO in PyTorch',
  summary: 'A working single-scale detector in about 150 lines.',
  minutes: 18,
  steps: [
    {
      title: 'The plan',
      viz: 'architecture',
      props: { selected: 'head5' },
      caption: 'A small backbone, one head, one grid.',
      body: `<p>Everything so far has been a real detector. This lesson builds a toy one: a small convolutional backbone, a single 20 x 20 head, one box per cell, and the same loss structure YOLO uses.</p>
        <p>It will not beat YOLO26. It will detect large objects on a simple dataset, and after writing it, every line of the real thing will look familiar.</p>`,
    },
    {
      title: 'Dataset and targets',
      viz: 'grid',
      props: { s: 20 },
      caption: 'Each image becomes a 20 x 20 grid of targets.',
      body: `<p>The dataset returns an image and a list of boxes. Before training, we convert that list into a target tensor with the same shape as the model's output: for every cell, the box it owns and a flag saying whether it owns anything.</p>
        <p>This conversion is where most bugs live. Print it, draw it, and check that the box lands in the cell you expect.</p>`,
      code: {
        lang: 'python',
        title: 'boxes to grid targets',
        source: `S = 20
target = torch.zeros(S, S, 5)          # tx, ty, tw, th, objectness

for cls, x1, y1, x2, y2 in boxes:
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
    col, row = int(cx * S), int(cy * S)
    target[row, col] = torch.tensor([
        cx * S - col, cy * S - row,    # offset inside the cell
        x2 - x1, y2 - y1,              # size, normalised
        1.0,                           # this cell owns an object
    ])`,
      },
    },
    {
      title: 'The model',
      viz: 'architecture',
      props: { selected: 'stem' },
      caption: 'Four convolutions and a 1 x 1 head.',
      body: `<p>The backbone is deliberately boring: three strided convolutions to shrink the image by 8, then a 1 x 1 convolution that maps features to five numbers per cell.</p>
        <p>That last layer is the head. In a real detector there would be three of them, a neck between them, and 84 numbers per cell instead of five.</p>`,
      code: {
        lang: 'python',
        title: 'mini YOLO',
        source: `import torch.nn as nn

class MiniYOLO(nn.Module):
    def __init__(self, S=20):
        super().__init__()
        self.S = S
        self.backbone = nn.Sequential(
            nn.Conv2d(3, 32, 3, 2, 1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.Conv2d(32, 64, 3, 2, 1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.Conv2d(64, 128, 3, 2, 1), nn.BatchNorm2d(128), nn.ReLU(),
        )
        self.head = nn.Conv2d(128, 5, 1)     # 5 numbers per cell

    def forward(self, x):
        y = self.head(self.backbone(x))       # (B, 5, S, S)
        return y.permute(0, 2, 3, 1)          # (B, S, S, 5)`,
      },
    },
    {
      title: 'The loss',
      viz: 'loss',
      props: {},
      caption: 'Box error where there is an object, confidence everywhere.',
      body: `<p>Two terms are enough for a toy: mean squared error on the box for cells that own an object, and binary cross-entropy on objectness for every cell.</p>
        <p>Weight the objectness term up, because 399 of 400 cells are empty and the easy answer is "predict nothing".</p>`,
      code: {
        lang: 'python',
        title: 'two-term loss',
        source: `def yolo_loss(pred, target, lambda_obj=5.0):
    obj = target[..., 4]                       # 1 where a cell owns an object
    box_loss = (((pred[..., :4] - target[..., :4]) ** 2).mean(-1) * obj).sum()
    box_loss = box_loss / obj.sum().clamp(min=1)

    obj_loss = F.binary_cross_entropy_with_logits(pred[..., 4], obj)
    return box_loss + lambda_obj * obj_loss`,
      },
    },
    {
      title: 'The training loop',
      viz: 'loss',
      props: {},
      caption: 'Thirty lines, and it trains.',
      body: `<p>Standard PyTorch: batches, forward, loss, backward, step. Watch the objectness loss first; it should fall fast. If it does not, your targets are probably wrong.</p>`,
      code: {
        lang: 'python',
        title: 'train',
        source: `model = MiniYOLO().cuda()
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)

for epoch in range(50):
    for images, boxes in loader:
        pred = model(images.cuda())
        target = build_targets(boxes, S=20).cuda()
        loss = yolo_loss(pred, target)
        opt.zero_grad(); loss.backward(); opt.step()
    print(epoch, loss.item())`,
      },
    },
    {
      title: 'Decode and clean up',
      viz: 'nms',
      props: { threshold: 0.5 },
      caption: 'Threshold the confidence, then NMS.',
      body: `<p>At inference, every cell gives a box and a confidence. Keep the cells above a threshold, convert offsets back to pixels, and run the same NMS from lesson 6.</p>
        <p>That is a complete detector: a backbone, a head, a loss, a decoder, and NMS. Everything else in modern YOLO is an improvement to one of those five parts.</p>`,
    },
    {
      title: 'What to try next',
      viz: 'timeline',
      props: { selected: 7 },
      caption: 'From toy to production is a series of upgrades.',
      body: `<p>Add a second head at a finer resolution and you have multi-scale. Replace squared error with IoU loss and boxes get tighter. Add class scores and you have real detection. Swap the backbone for a pretrained one and accuracy jumps.</p>
        <p>Each of those is one of the lessons you just read, applied to a model you wrote. That is the point of building it once by hand.</p>`,
    },
    {
      title: 'What breaks in a from-scratch detector',
      viz: 'loss',
      props: {},
      caption: 'The three failures everyone hits, in order.',
      body: `<p>Building a mini-YOLO yourself teaches the failure modes faster than any tutorial. First, the loss goes to NaN: almost always a learning rate that is too high, or targets that are not normalised. Second, the loss falls but the boxes are all in the same place: the assignment is broken and every cell is being trained on the same target. Third, the model detects one class well and ignores the rest: the dataset is imbalanced and the loss is averaging over background.</p>
        <p>Each of these is a five-minute fix once you know to look for it, and a week of confusion if you do not.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>If your mini model predicts identical boxes for every image, print the decoded output before the loss. If the numbers are identical across images, the network is not seeing the input at all: check that the tensor you feed is <code>N, C, H, W</code> and that you did not flatten the batch dimension by accident.</p>`,
      },
    },
    {
      title: 'Where to go from here',
      viz: 'architecture',
      props: { selected: 'head5' },
      caption: 'You now know enough to read the papers.',
      body: `<p>From here the useful next steps are: train a real detector on your own data, read one paper per generation with the source open beside you, and measure everything on your own images rather than trusting a benchmark.</p>
        <p>The ideas in this course are stable: grid, boxes, confidence, assignment, loss, NMS, mAP. The implementations change every year. If you can hold the ideas, each new version is a diff, not a new field.</p>`,
      exercise: {
        q: `<p>Someone tells you a new detector gets 3 points more mAP than the one you use. What three questions do you ask before switching?</p>`,
        a: `<p>Which mAP, 0.5 or 0.5:0.95, and on which dataset. What it costs at inference: latency, memory, and whether it still needs NMS. And how it behaves on your data, because a benchmark win on COCO says little about a fixed camera and ten classes. If the answers are good, the switch is a two-hour experiment, not a decision.</p>`,
      },
    },
  ],
};
