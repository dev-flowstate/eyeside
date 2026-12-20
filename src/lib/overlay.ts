import { TUNING, type Placed } from './spatial';

const BOX_COLOURS = { hazard: '#ff3b30', close: '#ff9500', near: '#ffd84d', far: '#00e5ff' };

/**
 * Debug view for judges and for tuning thresholds: boxes, labels and the left/ahead/right lines,
 * lined up with the video, which is shown with object-fit: cover.
 */
export function drawOverlay(canvas: HTMLCanvasElement, video: HTMLVideoElement, items: Placed[]): void {
  const ctx = canvas.getContext('2d');
  const { videoWidth, videoHeight } = video;
  if (!ctx || !videoWidth || !videoHeight) return;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  // Same mapping as object-fit: cover.
  const scale = Math.max(width / videoWidth, height / videoHeight);
  const offsetX = (width - videoWidth * scale) / 2;
  const offsetY = (height - videoHeight * scale) / 2;

  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  // Where the clock hour changes: every 30 degrees from the centre, at 15, 45 and 75 degrees.
  const edges = [-75, -45, -15, 15, 45, 75]
    .map((deg) => 0.5 + deg / TUNING.fovDegrees)
    .filter((share) => share > 0 && share < 1);
  for (const edge of edges) {
    const x = offsetX + edge * videoWidth * scale;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.font = 'bold 18px ui-monospace, monospace';
  ctx.textBaseline = 'top';
  for (const item of items) {
    const [x, y, w, h] = item.bbox;
    const colour = item.hazard ? BOX_COLOURS.hazard : BOX_COLOURS[item.distance];
    const left = offsetX + x * scale;
    const top = offsetY + y * scale;
    ctx.lineWidth = 4;
    ctx.strokeStyle = colour;
    ctx.strokeRect(left, top, w * scale, h * scale);

    // The label spells everything out, so the colours are never the only information.
    const text = `${item.label} ${Math.round(item.score * 100)}% · ${item.direction} o'clock · ${item.steps} steps · h ${Math.round((h / videoHeight) * 100)}%`;
    const labelTop = Math.max(0, top - 26);
    ctx.fillStyle = colour;
    ctx.fillRect(left, labelTop, ctx.measureText(text).width + 12, 26);
    ctx.fillStyle = '#111';
    ctx.fillText(text, left + 6, labelTop + 4);
  }
}

export function clearOverlay(canvas: HTMLCanvasElement): void {
  canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
}
