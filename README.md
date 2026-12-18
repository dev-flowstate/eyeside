# Eyeside

A talking guide for blind and low-vision people that opens from a link and speaks Urdu.
Point the phone's back camera ahead and Eyeside says what is in front of you, which side it is on,
and how close it is. Eyeside is a helper used alongside a white cane or a guide, never instead of them.

Built for Banao Express 2026. This README covers setup and deploy; limits, privacy and the demo
script are added in Phase 8.

## Status

| Phase | What                                                              | State |
| ----- | ----------------------------------------------------------------- | ----- |
| 1     | Project, styles, Urdu/English strings, onboarding, speech queue   | Done  |
| 2     | Camera, guide screen, live regions, wake lock                     | Done  |
| 3     | On-device detection, spatial alerts, vibration, debug boxes       | Done  |
| 4     | `/api/describe` with Gemini; Describe and Read wired up           | Next  |

Until Phase 4, the Describe and Read buttons only take a photo and say its size; the AI is not
connected yet.

## Tuning detection on a phone

Turn on **Settings → Debug boxes** to see what the model sees: each box shows its label, score,
direction, distance band and height share (`h 45%`), with dashed lines at the left/right edges.

Thresholds can be changed live from the address bar, no redeploy needed:

| Parameter | Default | Meaning                                         |
| --------- | ------- | ----------------------------------------------- |
| `score`   | 0.55    | Ignore detections less sure than this           |
| `left`    | 0.33    | Box centre left of this share of width: "left"  |
| `right`   | 0.67    | Box centre right of this share: "right"         |
| `near`    | 0.3     | Box taller than this share of height: "near"    |
| `close`   | 0.6     | Box taller than this share of height: "close"   |

Example: `https://your-app.vercel.app/?near=0.25&close=0.5`

**Known limit:** COCO-SSD does not detect stairs, doors, potholes, open drains or kerbs. The
Describe button covers these (Phase 4), and its prompt asks the AI to look for them first.

## Run locally

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` type-checks and builds into `dist/`.

## Test on an Android phone

The camera (from Phase 2) only works on **https** or **localhost**, so:

- **Easiest:** deploy to Vercel (below) and open the Vercel link in Chrome on the phone.
- **Same Wi-Fi, speech only:** `npm run dev` prints a `Network:` address such as
  `http://192.168.1.5:5173`. Open it on the phone. Speech works there; the camera will not.
- **USB, with camera:** plug the phone in with USB debugging on, open `chrome://inspect` on the
  computer, turn on *Port forwarding* for `5173 → localhost:5173`, then open
  `http://localhost:5173` on the phone.

### Urdu voice on the phone

Eyeside speaks Urdu script with an Urdu voice when the phone has one. If not, it says so once and
speaks Roman Urdu with an English voice. To install the Urdu voice on Android:
Settings → Accessibility (or System → Languages) → Text-to-speech output → Preferred engine:
**Speech Services by Google** → ⚙ → Install voice data → **Urdu (Pakistan)**.
Then reload Eyeside.

## Deploy to Vercel (free)

**Option A: from GitHub (auto-deploys on every push)**

1. Sign in at https://vercel.com with GitHub.
2. *Add New → Project*, pick this repository, keep the detected **Vite** settings, press *Deploy*.
3. Every push to `main` now redeploys. The link looks like `https://eyeside-xxxx.vercel.app`.

**Option B: from the command line**

```bash
npx vercel          # first time: log in, link the project, get a preview URL
npx vercel --prod   # production URL
```

Environment variables (from Phase 4: `GEMINI_API_KEY`, `GEMINI_MODEL`) go in
Vercel → Project → Settings → Environment Variables, never in the code.

## Notes for the team

- **TypeScript is pinned to 5.9 on purpose.** TypeScript 7 has no JavaScript API, and Vercel uses
  that API to compile the `/api` functions we add in Phase 4.
- **No React StrictMode.** In development it runs effects twice, which would speak every line twice.
