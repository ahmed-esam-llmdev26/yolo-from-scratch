import taskSwitcher from './task-switcher.js';
import pixel from './pixel.js';
import convolution from './convolution.js';
import grid from './grid.js';
import encoding from './encoding.js';
import iou from './iou.js';
import nms from './nms.js';
import anchors from './anchors.js';
import loss from './loss.js';
import metrics from './metrics.js';
import timeline from './timeline.js';
import architecture from './architecture.js';
import sliding from './sliding.js';
import augment from './augment.js';

const REGISTRY = {
  'task-switcher': taskSwitcher,
  pixel,
  convolution,
  grid,
  encoding,
  iou,
  nms,
  anchors,
  loss,
  metrics,
  timeline,
  architecture,
  sliding,
  augment,
};

export function createViz(type, props = {}) {
  const factory = REGISTRY[type];
  if (!factory) throw new Error(`Unknown visualization: ${type}`);
  const result = factory(props);
  if (result instanceof Element) return { el: result };
  return result;
}
