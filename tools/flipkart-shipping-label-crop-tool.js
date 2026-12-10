/*
 * Flipkart Shipping Label Crop Tool.
 * The shared engine does the work; this module only selects the Flipkart rules.
 * 100% client-side, no upload, no login, no watermark.
 */
import { mountLabelCropTool } from './label-crop-engine.js';

export function mount(container) {
  return mountLabelCropTool(container, 'flipkart');
}
