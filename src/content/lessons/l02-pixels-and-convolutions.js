export default {
  number: 2,
  phase: 1,
  title: 'Pixels, channels and convolutions',
  summary: 'How a picture becomes numbers, and how filters turn those numbers into features.',
  minutes: 9,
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
  ],
};
