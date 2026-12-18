export type CameraProblem = 'denied' | 'not-found' | 'busy' | 'unsupported' | 'failed';

export class CameraError extends Error {
  readonly problem: CameraProblem;

  constructor(problem: CameraProblem) {
    super(`Camera problem: ${problem}`);
    this.problem = problem;
  }
}

export interface Frame {
  /** JPEG as base64, without the "data:" prefix. */
  base64: string;
  width: number;
  height: number;
}

// 720p so Read gets enough detail for small print (medicine strength, expiry dates).
// Detection is unaffected: COCO-SSD shrinks every frame to 300 px before looking at it.
const CONSTRAINTS: MediaStreamConstraints = {
  video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
  audio: false,
};
const FRAME_QUALITY = 0.7;

let stream: MediaStream | null = null;
// Bumped by every start and stop, so a slow start that finishes after a stop knows to give the camera back.
let generation = 0;
const canvas = document.createElement('canvas');

/**
 * Opens the camera (rear if there is one, any camera otherwise) and plays it in `video`.
 * Returns false if stopCamera() was called while it was starting. Throws CameraError on failure.
 */
export async function startCamera(video: HTMLVideoElement): Promise<boolean> {
  const gen = ++generation;
  releaseStream();
  const opened = await openStream();
  if (gen !== generation) {
    opened.getTracks().forEach((track) => track.stop());
    return false;
  }
  stream = opened;
  video.srcObject = opened;
  try {
    await video.play();
  } catch (err) {
    if (gen !== generation) return false;
    throw new CameraError(problemFrom(err));
  }
  return gen === generation;
}

/** Turns the camera off completely (the phone's camera light goes out). */
export function stopCamera(video: HTMLVideoElement): void {
  generation++;
  releaseStream();
  video.srcObject = null;
}

/** The current video frame as a JPEG, long side at most `longSide` px. Null if no frame is showing yet. */
export function grabFrame(video: HTMLVideoElement, longSide: number): Frame | null {
  const { videoWidth, videoHeight } = video;
  if (!videoWidth || !videoHeight) return null;
  // Never enlarge: an upscaled frame adds bytes, not detail.
  const scale = Math.min(1, longSide / Math.max(videoWidth, videoHeight));
  const width = Math.round(videoWidth * scale);
  const height = Math.round(videoHeight * scale);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, width, height);
  const base64 = canvas.toDataURL('image/jpeg', FRAME_QUALITY).split(',')[1] ?? '';
  return { base64, width, height };
}

async function openStream(): Promise<MediaStream> {
  // mediaDevices is missing on plain-http pages and in very old browsers.
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported');
  try {
    return await navigator.mediaDevices.getUserMedia(CONSTRAINTS);
  } catch (err) {
    throw new CameraError(problemFrom(err));
  }
}

function releaseStream(): void {
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
}

function problemFrom(err: unknown): CameraProblem {
  const name = (err as { name?: unknown } | null)?.name;
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'denied';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'not-found';
    case 'NotReadableError':
    case 'AbortError':
      return 'busy';
    default:
      return 'failed';
  }
}
