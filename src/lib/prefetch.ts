/**
 * Starts the slow downloads while the first screen is showing, so the guide is ready sooner:
 * the detector code (about 0.8 MB) and the COCO-SSD model (about 5 MB). Downloads only: the
 * model is built and warmed up later, when the user starts, so the first screen stays responsive.
 * The service worker keeps both, so later visits load them from the phone.
 */
const MODEL_JSON = 'https://storage.googleapis.com/tfjs-models/savedmodel/ssdlite_mobilenet_v2/model.json';

let started = false;

export function prefetchGuide(): void {
  if (started) return;
  started = true;
  const run = () => {
    void import('./detector').catch(() => {});
    void fetch(MODEL_JSON)
      .then((res) => (res.ok ? res.json() : null))
      .then((model: { weightsManifest?: { paths: string[] }[] } | null) => {
        const base = MODEL_JSON.slice(0, MODEL_JSON.lastIndexOf('/') + 1);
        for (const group of model?.weightsManifest ?? []) {
          for (const path of group.paths) void fetch(base + path).catch(() => {});
        }
      })
      .catch(() => {});
  };
  // After the first screen has painted, so it never waits on these.
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 300);
}
