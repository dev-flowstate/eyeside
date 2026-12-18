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
| 4     | `/api/describe` with Gemini; Describe and Read wired up           | Done  |
| 5     | Voice commands, gestures, full Settings, privacy page             | Done  |
| 6     | Installable app, offline shell, performance, low light            | Done  |
| 7     | Accessibility pass with TalkBack, contrast, Urdu wording, bugs    | Done  |
| 8     | README, demo script, landing line for judges, final deploy        | Next  |

## Accessibility

**TalkBack.** Onboarding asks once, right after the language: *"Do you use TalkBack?"* (also in
Settings as **Speaks with: Eyeside voice / TalkBack**). With TalkBack, Eyeside does not use its own
voice at all, so the two never talk over each other: every line goes to the ARIA live regions and
TalkBack reads it, hazards through the assertive region so they interrupt. The speech queue keeps
the same pace and priorities. Gestures and the 0.3 s double-tap wait are off, since TalkBack owns
touch. Without TalkBack, Eyeside speaks itself and still writes every line to the live regions.

**Measured on every screen, in both themes** (390×780, Urdu), by a script that reads the rendered
page: text contrast at least **9.9:1** everywhere (target 7:1), no text under 24 px, every button
at least 64×64 px with a name, every piece of Urdu-script text inside `lang="ur"`. The three guide
buttons are 32% of the screen height each.

Also: real `<button>`s with names in the current language, focus moved to each new screen's
heading, visible focus ring, `dir="rtl"` for Urdu, nothing shown only by colour (debug boxes are
labelled in words), `prefers-reduced-motion` respected, a 30 ms tap buzz on every button.

**Urdu wording.** Far is spoken as *"faasle par"* in Roman Urdu, because the English voice that
reads Roman Urdu says *"door"* as the English word "door". "Person" is *آدمی (aadmi)* as the spec
asks; *شخص (shakhs)* would be gender-neutral if preferred (`src/lib/i18n.ts`).

## Install and offline

Eyeside is an installable web app: in Chrome, **⋮ → Add to Home screen** (or **Install app**) puts it
on the home screen with its own icon, full screen, no address bar.

`public/sw.js` (a small hand-written service worker, production builds only) makes it work offline:

- The page and built files are cached as they load; the page always tries the network first, so a
  new deploy shows up on the next visit with internet.
- The 5 MB detection model is cached the first time the guide opens. **Open the guide once with
  internet**; after that, live guidance works in airplane mode. Describe and Read need internet and
  say so.
- The model starts downloading at the Start tap, so on a first visit it loads during the spoken
  introduction. It is warmed up (GPU programs compiled) before the app says "Ready".

To test offline locally: `npm run build`, `npm run preview`, open the guide once, then stop the
preview server and reload: the app still opens and guides.

## Edge states

All spoken, all shown:

| Situation                                | What happens                                                     |
| ---------------------------------------- | ---------------------------------------------------------------- |
| Camera permission refused                | Steps to allow it in Chrome, and a Try again button              |
| No camera / camera busy / old browser    | Explained, with Try again                                        |
| Camera stops mid-use (another app)       | "The camera stopped", with Try again                             |
| No rear camera                           | Uses whatever camera there is                                    |
| Model fails to load, or the GPU gives up | Says live alerts are off; Describe and Read still work; Pause then Start retries |
| No Urdu voice                            | Says so once, speaks Roman Urdu with an English voice            |
| No speech recognition                    | Voice commands are hidden from Settings                          |
| Offline                                  | Live guide works; Describe and Read say there is no internet     |
| Too dark                                 | "It is too dark", at most once every 20 s (threshold: `?dark=40`) |
| Tab hidden / phone locked                | Camera, detection and wake lock stop; they restart on return    |

## Using Eyeside without looking

On the guide screen, besides the three big buttons (top: Describe, middle: Read, bottom: Pause/Start):

| Gesture (anywhere)  | Does            |
| ------------------- | --------------- |
| Double tap          | Describe        |
| Long press (0.6 s)  | Read            |
| Two-finger tap      | Pause / Start   |

Read and Pause act 0.3 s after a single tap, to tell it apart from a double tap; Describe acts at once.
With TalkBack on, TalkBack keeps touches for itself, so use its own double tap on the buttons.

**Voice commands** (Settings → Voice commands, off by default):

| Say                                       | Does              |
| ----------------------------------------- | ----------------- |
| batao, kya hai, describe, what's ahead    | Describe          |
| parho, read, read this                    | Read              |
| ruko, stop, bas                           | Pause             |
| chalo, start, shuru                       | Start             |
| Urdu, English                             | Switch language   |
| settings                                  | Open Settings     |

They work in Urdu and English (Urdu script or Roman), pause while Eyeside is talking so it does not
hear itself, and switch themselves off with a spoken message after three failures. On Android
Chrome, speech recognition is done by Google's servers (so it needs internet), and some phones
play a short beep each time listening restarts.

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
| `dark`    | 40      | Average brightness (0–255) below which it is "too dark" |

Example: `https://your-app.vercel.app/?near=0.25&close=0.5`

**Known limit:** COCO-SSD does not detect stairs, doors, potholes, open drains or kerbs. The
Describe button covers these, and its prompt asks the AI to look for them first.

### Tested on real walking video

Two Creative Commons walks from Wikimedia Commons were played into the app as the camera
(1280×720, debug boxes on): a night walk on Valiasr Street, Tehran (crowded, cars and stalls) and a
daytime walk down Calle Preciados, Madrid (dense pedestrian crowd).

- People are found reliably by day and at night, near and far, with sensible left/ahead/right;
  cars and traffic lights were also picked up. Detection took 30–45 ms a frame on a laptop GPU.
- In a crowd the "nearest person" keeps changing between frames. That used to re-announce
  "Person, ahead, close" every ~3 s; the announcer now waits 2 s before treating "moved away" as
  real and needs a new direction to hold for 2 frames. Same minute of Tehran: 16 → 12 alerts, hazard
  buzzes 11 → 5. Madrid: 7 alerts in 40 s, all useful.
- The model once called a food stall a "train" (58%). Classes that are almost never really in front
  of a walker (train, airplane, boat, elephant, bear, zebra, giraffe, skis, snowboard, surfboard) now
  need 75% certainty.
- Weak spots: dark stretches at night (often nothing detected), and small, dim objects such as café
  chairs at a distance. Use Describe there.

## Describe and Read (Gemini)

The browser sends one JPEG frame to `/api/describe` (a Vercel function in `api/describe.ts`), which
calls the Gemini API and returns a short answer to speak. The key never reaches the browser.

1. Get a free key at https://aistudio.google.com → **Get API key** (no card needed).
2. In Vercel → Project → Settings → Environment Variables, add:
   - `GEMINI_API_KEY` = your key
   - `GEMINI_MODEL` = a Flash model from AI Studio's list, e.g. `gemini-3.8-flash`
3. Redeploy (Deployments → ⋯ → Redeploy), because env changes only apply to new deployments.

To run the function locally too: `npx vercel link`, `npx vercel env pull .env.local`, then
`npx vercel dev` instead of `npm run dev`. (`npm run dev` serves the app but not `/api`.)

Notes:

- **Photo size:** the camera runs at 1280×720. Describe sends the photo scaled to 768 px on its
  long side (a scene needs little detail); Read sends the full frame so small print such as
  medicine strength and expiry dates stays legible. Both are far under the 1.5 MB server limit.
  Detection is barely affected (COCO-SSD shrinks frames to 300 px), but if live alerts lag on an
  older phone, lower `width`/`height` in `src/lib/camera.ts`.
- **Thinking tokens:** current Gemini models "think" before answering, and that counts towards
  the output limit; a small limit gives empty answers. The function sets thinking to `low`
  (Gemini 3/4) or off (2.5) and allows 1024 output tokens; the prompts keep answers to 35 / 60 words.
- **Rate limit:** 10 requests a minute per IP, kept in memory on each server instance. It protects
  the free quota from one phone or script; it is not a hard global limit.
- **No Urdu voice:** if the phone has none, the app asks Gemini for Roman Urdu so an English
  voice can still read the answer aloud.
- **Privacy:** Eyeside stores nothing and the function never logs the image. On the free tier,
  Google's terms let Google use what is sent to the API (here, that one photo) to improve its
  products. Check the current terms at https://ai.google.dev/gemini-api/terms.
- **Errors:** "busy" when Gemini or our limit says 429, "no internet" when the phone is offline
  (live alerts keep working, they run on the phone), "could not get an answer" for anything else.
  Problems with the key or model name show up in Vercel → Project → Logs.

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

Environment variables (`GEMINI_API_KEY`, `GEMINI_MODEL`) go in
Vercel → Project → Settings → Environment Variables, never in the code. This repository is
public: a key committed by mistake can be found and used by anyone. `.env*` files are git-ignored
(except `.env.example`, which holds no key).

## Notes for the team

- **TypeScript is pinned to 5.9 on purpose.** TypeScript 7 has no JavaScript API, and Vercel uses
  that API to compile the `/api` functions.
- **The root `tsconfig.json` has compiler options** even though `tsc -b` only follows its
  references: Vercel ignores project references and uses those options to compile `/api`.
- **No React StrictMode.** In development it runs effects twice, which would speak every line twice.
