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

/** Loads COCO-SSD (lite MobileNet v2, WebGL) once; later calls reuse it. After a failure, the next call retries. */
export function loadDetector(): Promise<Detector> {
  loading ??= create().catch((err: unknown) => {
    loading = null;
    throw err;
  });
  return loading;
}

async function create(): Promise<Detector> {
  if (!(await tf.setBackend('webgl'))) throw new Error('WebGL is not available');
  await tf.ready();
  const model = await load({ base: 'lite_mobilenet_v2' });
  return {
    async detect(video) {
      const found = await model.detect(video, MAX_BOXES, FLOOR_SCORE);
      return found.map((o) => ({ label: o.class, score: o.score, bbox: o.bbox }));
    },
  };
}
