export default {
  number: 2,
  phase: 1,
  title: 'Pixels, channels and convolutions',
  summary: 'How a picture becomes numbers, and how filters turn those numbers into features.',
  minutes: 13,
  steps: [
    {
      title: 'An image is a grid of numbers',
      viz: 'pixel',
      props: { channel: 'rgb' },
      caption: 'Every cell is a pixel. Every pixel is three numbers between 0 and 255.',
      body: `<p>To a computer there is no picture. There is a grid of numbers, three per cell: how much red, green and blue.</p>
        <p>A 920 x 560 photo is 515,200 cells, which is 1,545,600 numbers. That is the entire input to the network, and every number matters.</p>`,
      try: 'Tap any pixel to read its exact values. Turn on "Show values" to see the grid as the network does.',
    },
    {
      title: 'Colour is three grids stacked',
      viz: 'pixel',
      props: { channel: 'r' },
      caption: 'A tensor is just grids stacked on top of each other.',
      body: `<p>Split the image into its red, green and blue channels and you get three separate grids of the same size. Stack them and you have a tensor of shape <code>height x width x 3</code>.</p>
        <p>Almost every operation from here on is the same kind of object: a grid, or a stack of grids. When a paper says "feature map of 80 x 80 x 256", it means 256 grids of 80 by 80 numbers.</p>`,
      try: 'Switch to the R, G and B tabs. The shape of the scene is in all three, the colour is in the differences.',
    },
    {
      title: 'A filter is a tiny pattern matcher',
      viz: 'convolution',
      props: { kernel: 'vertical', pos: 24 },
      caption: 'A 3 x 3 kernel looks at nine numbers and produces one.',
      body: `<p>A convolution takes a small grid of weights (a <em>kernel</em>), lays it over a patch of the image, multiplies each weight by the pixel under it, and adds everything up. One number comes out.</p>
        <p>The kernel on the left is a vertical edge detector: negative on the left column, positive on the right. Where the image is flat, the negatives and positives cancel and the output is near zero. Where brightness jumps from dark to bright, the sum is large.</p>`,
      try: 'Drag the window slider across the image and watch which output cells light up.',
    },
    {
      title: 'Slide the filter, build a map',
      viz: 'convolution',
      props: { kernel: 'vertical', pos: 40 },
      caption: 'One kernel over one image produces one feature map.',
      body: `<p>Slide that same kernel over every position and you get a new grid: the <strong>feature map</strong>. A 9 x 9 input and a 3 x 3 kernel produce a 7 x 7 map, because the kernel can only be centred in 7 places per axis.</p>
        <p>The map is smaller than the image and it no longer shows colour. It shows <em>where the pattern occurred</em>. That trade, resolution for meaning, is what every layer of a CNN does.</p>`,
    },
    {
      title: 'Different filters, different features',
      viz: 'convolution',
      props: { kernel: 'horizontal', pos: 24 },
      caption: 'The kernel decides what the layer is looking for.',
      body: `<p>Swap the kernel and the same image produces a different map. A horizontal edge detector lights up on horizontal boundaries. A blur averages neighbours and removes detail. A sharpen does the opposite.</p>
        <p>In a real network nobody writes these kernels by hand. They are learned: the training process adjusts the numbers until the maps become useful for the final task.</p>`,
      try: 'Cycle through vertical, horizontal, blur and sharpen with the same window selected.',
    },
    {
      title: 'The arithmetic of one layer',
      viz: 'convolution',
      props: { kernel: 'vertical', pos: 32 },
      caption: 'Every layer has three numbers you can compute in your head.',
      body: `<p>Three numbers describe a convolutional layer: how big the output is, how many parameters it has, and how much work it does.</p>
        <p>Output size follows <code>(W - K + 2P) / S + 1</code>, where W is the input side, K the kernel, P the padding and S the stride. A 640-wide input, a 3 x 3 kernel, padding 1 and stride 1 gives <code>(640 - 3 + 2) / 1 + 1 = 640</code>. Same size, which is why padding 1 with a 3 x 3 kernel is the default everywhere.</p>
        <p>Parameters are <code>K * K * C_in * C_out + C_out</code>. For 3 input channels, 32 output filters and a 3 x 3 kernel that is <code>3 * 3 * 3 * 32 + 32 = 896</code>. Tiny. The cost is not in the parameters, it is in the multiplications.</p>`,
      worked: {
        title: 'One 3 x 3 layer, three numbers',
        lines: [
          'input      640 x 640 x 3',
          'kernel     3 x 3, 32 filters, stride 1, pad 1',
          'output     640 x 640 x 32',
          'params     3*3*3*32 + 32          = 896',
          'multiplies 640*640*32*3*3*3   = 353,894,400',
        ],
      },
      exercise: {
        q: `<p>A layer takes a 320 x 320 x 64 input, uses a 3 x 3 kernel with stride 2 and padding 1, and outputs 128 channels. What is the output shape, and how many parameters does the layer have?</p>`,
        a: `<p>Output side is <code>(320 - 3 + 2) / 2 + 1 = 160</code>, so the shape is <code>160 x 160 x 128</code>. Parameters are <code>3 * 3 * 64 * 128 + 128 = 73,856</code>. Stride 2 is how a network halves resolution without a separate pooling layer, which is exactly what the backbone does before the detection head reads the grid.</p>`,
      },
    },
    {
      title: 'Stack the maps and features get abstract',
      viz: 'convolution',
      props: { kernel: 'sharpen', pos: 20 },
      caption: 'Early layers see edges. Deep layers see objects.',
      body: `<p>One convolution gives one map. A layer with 32 kernels gives 32 maps, and the next layer convolves over all of them at once.</p>
        <p>Near the input, filters learn edges and colour blobs. A few layers deeper they combine into corners and textures. Deeper still, into wheels, windows and faces. At the end of a detector's backbone, a single cell can mean "a car-shaped thing is around here".</p>
        <p>That last sentence is the whole reason YOLO can work: by the time the image has passed through the backbone, the grid cells already know something.</p>`,
      code: {
        lang: 'python',
        title: 'a convolution by hand',
        source: `import numpy as np

image  = np.array([[0.1, 0.1, 0.9],
                   [0.1, 0.1, 0.9],
                   [0.1, 0.1, 0.9]])
kernel = np.array([[-1, 0, 1],
                   [-1, 0, 1],
                   [-1, 0, 1]])

feature = (image * kernel).sum()   # 2.4: a strong vertical edge`,
      },
    },
    {
      title: 'What breaks when you get the shapes wrong',
      viz: 'convolution',
      props: { kernel: 'blur', pos: 28 },
      caption: 'Most bugs in a detector are shape bugs wearing a costume.',
      body: `<p>A model that trains without error and predicts nonsense is almost always a shape mismatch somewhere: channels in the wrong order, a stride that halves the grid when the head expects the original size, or a feature map flattened with the wrong ordering.</p>
        <p>Two habits prevent nearly all of it. Print the shape at the end of every block while you build, and keep the units straight: <code>N, C, H, W</code> in PyTorch, <code>N, H, W, C</code> in TensorFlow and in most image libraries. Mixing those two is the single most common first-day bug.</p>`,
      warn: {
        label: 'What breaks',
        body: `<p>If your loss goes to NaN in the first fifty steps, check the input range before you touch the learning rate. Pixels in 0..255 instead of 0..1 turn a normal gradient into a huge one, and the first update blows the weights up.</p>`,
      },
    },
  ],
};
