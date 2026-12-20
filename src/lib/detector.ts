import '@tensorflow/tfjs-backend-webgl';
// COCO-SSD switches to the CPU backend for its last step (non-max suppression) on every frame,
// so it must be registered even though inference runs on WebGL.
import '@tensorflow/tfjs-backend-cpu';
import * as tf from '@tensorflow/tfjs-core';
import { load } from '@tensorflow-models/coco-ssd';

export interface Detection {
  /** COCO class name, e.g. "chair". */
  label: string;
  score: number;
  /** [x, y, width, height] in video pixels. */
  bbox: [number, number, number, number];
}

/** All the guide needs from an object detector, so COCO-SSD can be swapped (e.g. for MediaPipe). */
export interface Detector {
  detect(video: HTMLVideoElement): Promise<Detection[]>;
}

// Below the 0.55 used for announcing, so that threshold (spatial.ts) can also be tuned downwards.
const FLOOR_SCORE = 0.4;
const MAX_BOXES = 20;

let loading: Promise<Detector> | null = null;

/**
 * Loads and warms up COCO-SSD (lite MobileNet v2, WebGL) once; later calls reuse it.
 * Safe to call early (the app does, at the Start tap) so the download overlaps onboarding.
 */
export function loadDetector(): Promise<Detector> {
  loading ??= create().catch((err: unknown) => {
    loading = null;
    throw err;
  });
  return loading;
}

/** After the GPU fails mid-run (e.g. WebGL context lost), the next loadDetector() starts afresh. */
export function forgetDetector(): void {
  loading = null;
}

async function create(): Promise<Detector> {
  if (!(await tf.setBackend('webgl'))) throw new Error('WebGL is not available');
  await tf.ready();
  const model = await load({ base: 'lite_mobilenet_v2' });

  // The first run compiles the WebGL shaders, which takes seconds on a phone. Do it now,
  // before the app says "Ready", rather than on the first real camera frame. Some shaders
  // depend on the input size, so use the usual camera frame: 720p held upright.
  const blank = tf.zeros([1280, 720, 3], 'int32') as tf.Tensor3D;
  await model.detect(blank);
  blank.dispose();

  return {
    async detect(video) {
      const found = await model.detect(video, MAX_BOXES, FLOOR_SCORE);
      return found.map((o) => ({ label: o.class, score: o.score, bbox: o.bbox }));
    },
  };
}
