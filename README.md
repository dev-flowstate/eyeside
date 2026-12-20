# Eyeside

**A guide for people who can't see, that opens from a WhatsApp link and speaks Urdu.**

Point the phone's back camera ahead. Eyeside says what is in front of you, which side it is on and
how close it is, in Urdu or English, with vibration that gets stronger as things get closer. Press
**Describe** to hear about the whole scene, hazards first. Press **Read** to hear text: signs, bank
notes, medicine boxes. No install, no account, free.

> Eyeside is a helper. Keep using your cane or a guide. It never replaces them, and it says so.

Built for **Banao Express 2026** (72-hour buildathon, Pakistan).

- Phone test checklist: [TESTING.md](TESTING.md)
- Demo script: [below](#demo-script-about-3-minutes)

## What it does

| Feature | How |
| --- | --- |
| **Live guide** | On-device object detection (COCO-SSD, TensorFlow.js, WebGL) about 3 times a second. Spoken alerts like *"کرسی، گیارہ بجے، تین قدم"* / *"Chair, 11 o'clock, 3 steps"*. |
| **Smart announcing** | Speaks only what is new, closer, or has moved; people, vehicles and close objects first; never two lines at once; a close person or vehicle interrupts. Calm in crowds (tested on real street video). |
| **Clock dial** | The guide screen shows each detected object as a dot at its clock direction and step distance, for helpers, people with some sight, and judges watching a demo. Open `/?demo` on a computer with no camera to see it with sample objects. |
| **Vibration** | Near: short buzz. Close: double. Person or vehicle close: long triple. A 30 ms tap on every button. |
| **Describe** | One photo to Google's Gemini; two sentences, obstacles first, with clock directions and steps. |
| **Read** | Text read exactly; bank notes by value; medicines by name, strength and expiry. |
| **Urdu and English** | Everything on screen and spoken, switchable. Urdu voice when the phone has one, otherwise Roman Urdu with an English voice. |
| **Hands-free** | Big buttons, gestures (double tap, long press, two-finger tap), and voice commands (*batao, parho, ruko, chalo*). |
| **TalkBack** | Asked once at the start; with TalkBack, Eyeside speaks through it instead of over it. |
| **Installable, offline** | Add to Home screen; live guidance keeps working in airplane mode. |

## How it works

```
Phone camera (1280×720)
  ├─ every ~330 ms ─► COCO-SSD on the phone's GPU ─► direction + distance ─► announcer ─► speech queue ─► voice or TalkBack
  │                   (src/lib/detector.ts)          (spatial.ts)           (announcer.ts)  (speech.ts)    + vibration (haptics.ts)
  └─ Describe / Read ─► one JPEG ─► /api/describe (Vercel function) ─► Gemini ─► answer ─► speech queue
                                    (api/describe.ts: key stays here, image never logged)
```

- **Direction:** clock position from the box centre's angle in the camera's view (about 60°, so 11, 12 or 1 o'clock; 30° per hour). Tunable with `?fov=`.
- **Steps:** distance from box height and the object's usual real height (a person 1.65 m, a chair 0.9 m), in 0.7 m steps.
- **Describe:** the phone sends what it measured (object, clock position, steps) with the photo, and Gemini is told to use those positions.
- **Urgency:** box height as a share of the frame: over 60% close, over 30% near, else far.
- **Announcer:** an object must show in 2 of the last 3 frames; 4 s cooldown per kind of object
  (1.5 s for a close person or vehicle); "moved away" only counts after 2 s, so a crowd does not
  re-trigger every frame.
- **Speech queue:** hazard > answer > alert > system. A higher priority interrupts; alerts older than
  2 s are dropped.

## Run locally

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` type-checks and builds into `dist/`.
`npm run dev` serves the app but not `/api`; to run Describe and Read locally too:
`npx vercel link`, `npx vercel env pull .env.local`, then `npx vercel dev`.

## Deploy to Vercel (free)

1. Sign in at https://vercel.com with GitHub.
2. **Add New → Project**, pick this repository, keep the detected **Vite** settings.
3. **Settings → Environment Variables**, add (see [.env.example](.env.example)):
   - `GEMINI_API_KEY`: free key from https://aistudio.google.com → **Get API key**
   - `GEMINI_MODEL`: a Flash model from AI Studio's list, e.g. `gemini-3.5-flash-lite`
4. **Deploy**. Every push to `main` redeploys; after changing variables, redeploy once
   (Deployments → ⋯ → Redeploy).

Or from the command line: `npx vercel` (preview), then `npx vercel --prod`.

**This repository is public.** The key only ever goes in Vercel's settings. `.env*` files are
git-ignored (except `.env.example`, which holds no key). If a key leaks, delete it in AI Studio and
make a new one.

## Test on an Android phone

The camera needs **https** (or localhost), so test on the Vercel link. Follow [TESTING.md](TESTING.md).

- **Urdu voice:** Settings → Accessibility (or System → Languages) → Text-to-speech output →
  Preferred engine **Speech Services by Google** → ⚙ → Install voice data → **Urdu (Pakistan)**.
- **USB alternative with camera:** USB debugging on, `chrome://inspect` on the computer,
  Port forwarding `5173 → localhost:5173`, open `http://localhost:5173` on the phone.
- **Tuning:** add `?near=0.25&close=0.5&score=0.5&dark=30` to the address and reload (no redeploy).
  Settings → **Debug boxes** shows each box with label, score, direction, distance and height share.

| Parameter | Default | Meaning |
| --- | --- | --- |
| `score` | 0.55 | Ignore detections less sure than this (unlikely classes such as "train" need 0.75) |
| `left` / `right` | 0.33 / 0.67 | Box centre left / right of this share of the width |
| `near` / `close` | 0.3 / 0.6 | Box taller than this share of the height |
| `dark` | 40 | Average brightness (0–255) below which it says "too dark" |

## Using Eyeside without looking

Guide screen: three buttons, each about a third of the screen. Top **Describe** (بتاؤ), middle
**Read** (پڑھو), bottom **Pause / Start** (رکو / چلو). Settings: the small gear, top corner.

| Gesture, anywhere (TalkBack off) | Does |
| --- | --- |
| Double tap | Describe |
| Long press | Read |
| Two-finger tap | Pause / Start |

| Voice command (Settings → Voice commands) | Does |
| --- | --- |
| batao, kya hai, describe, what's ahead | Describe |
| parho, read, read this | Read |
| ruko, stop, bas | Pause |
| chalo, start, shuru | Start |
| Urdu, English | Switch language |
| settings | Open Settings |

**Settings:** language, speaks with (Eyeside voice / TalkBack), speech speed, how much it talks
(brief / normal / detailed), high contrast (follows phone / on / off), camera picture, vibration,
voice commands, debug boxes, replay introduction, privacy. Each one speaks its new value.

## Accessibility

- **TalkBack:** onboarding asks once; with TalkBack, Eyeside's own voice stays silent and every line
  goes to ARIA live regions (hazards to the assertive one), so the two never talk over each other.
  Gestures are off, since TalkBack owns touch. Without TalkBack, Eyeside speaks itself and still
  fills the live regions.
- **Measured on every screen, both themes:** text contrast at least **9.9:1** (target 7:1), no text
  under 24 px, every button at least 64×64 px and named, every piece of Urdu inside `lang="ur"`.
- Real buttons, focus moved to each new screen's heading, visible focus ring, `dir="rtl"` for Urdu,
  nothing shown by colour alone, `prefers-reduced-motion` respected.
- **Design:** "field notebook" (cream lined paper, black ink, sticker labels, pixel wordmark as
  inline SVG, so no font download). Black and yellow high contrast when the phone is in dark mode or
  asks for more contrast, or from Settings.

## Install and offline

Chrome **⋮ → Add to Home screen / Install app** puts the eye icon on the home screen; it opens full
screen. A small service worker ([public/sw.js](public/sw.js)) caches the page, the code and the 5 MB
model. **Open the guide once with internet**; after that the live guide works in airplane mode.
Describe and Read need internet and say so. The model starts downloading at the Start tap and is
warmed up before "Ready".

## Privacy

- No account, no personal data, no analytics, no third-party scripts that can see the camera.
- Video is processed on the phone and never stored or uploaded.
- Only when **Describe** or **Read** is pressed, one still photo goes to `/api/describe`, which
  forwards it to Google's Gemini API and keeps nothing; the image is never logged.
- **Google's free-tier terms apply to that one photo**: Google may use it to improve its products
  (https://ai.google.dev/gemini-api/terms).
- **Voice commands** (off by default) use Chrome's speech recognition, which sends audio to Google.
- Settings stay in `localStorage` on the phone. The in-app privacy page says the same in Urdu and
  English.

## Limits

- **COCO-SSD does not know stairs, doors, potholes, open drains or kerbs.** Describe covers these;
  its prompt asks the AI to look for them first.
- **Dark scenes:** at night the model often sees nothing. Eyeside says "Roshni kam hai" (at most
  every 20 s); use Describe.
- **Small, dim, distant objects** (e.g. café chairs across a dark street) are missed.
- **Distance is estimated from box height**, so a tall person counts as closer than a short bottle at
  the same distance. Tune `near` / `close` on the phone.
- **Crowds:** still an alert every few seconds about nearby people (that is the 4 s cooldown).
- **TalkBack cannot be detected by a web page**, so the user is asked.
- **Voice commands** need internet on Android Chrome, and some phones beep each time listening
  restarts.
- **iPhone:** not tested. There is no vibration there (iOS has no vibration API); everything else
  uses standard web APIs that Safari also has, but check before relying on it.
- **Gemini free tier:** rate-limited per project; the app says "busy" when the limit is hit. The
  function also allows 10 requests a minute per IP.

## Demo script (about 3 minutes)

**Before the demo:** Urdu voice installed on the phone · Describe tested once on the venue Wi-Fi ·
guide opened once with internet (so offline works) · Voice commands on and microphone allowed ·
volume and brightness up, Do Not Disturb on, phone charged · a second screen mirroring the phone
(e.g. [scrcpy](https://github.com/Genymobile/scrcpy) over USB, free) with Settings → Debug boxes on ·
for the full first-run flow, clear the site's data · the backup video ready.

1. **Problem (20 s).** Pakistan has millions of people who are blind or have low vision. Most guide
   apps need an install, don't speak Urdu, and don't know our notes or medicines.
2. **Open from WhatsApp (20 s).** Tap the Eyeside link in a WhatsApp chat on a normal Android phone.
   No install. Point at the pitch line on screen, tap **Start**; it speaks in Urdu. Choose Urdu,
   answer *No* to TalkBack, let the safety note play.
3. **Live guide (60 s).** A blindfolded teammate holds the phone and walks across the room toward two
   chairs, a bag and a standing person. Eyeside calls each out before they reach it, with stronger
   vibration as they get close; when the person steps in front, it interrupts. Judges watch the
   debug boxes on the second screen.
4. **Describe (20 s).** The teammate says **"batao"**. Eyeside describes the room in Urdu, hazards
   first, with clock directions.
5. **Read (30 s).** Hold up a Rs 500 note: *"پانچ سو روپے کا نوٹ"*. Hold up a medicine box: name,
   strength, expiry, and the doctor line.
6. **Privacy and offline (20 s).** Airplane mode on: the live guide keeps working because detection
   runs on the phone; Describe says there is no internet. Only a tapped photo ever leaves the phone,
   and nothing is saved.
7. **Close (20 s).** Free, works from a link, Urdu first. Next: more Pakistani languages, stairs and
   drain detection, partnering with schools for the blind.

### Backup video (record on the phone before the demo)

Screen-record the phone with sound, about 2 minutes: Start → Urdu intro (10 s) → walk to a chair:
far, near, close with the screen visible (30 s) → a person steps in front and interrupts (10 s) →
"batao" and the answer (20 s) → Rs 500 note and a medicine box with Read (30 s) → airplane mode, the
guide still talking (15 s).

## Project structure

```
api/describe.ts            Vercel function: validation, rate limit, prompts, Gemini call
public/                    manifest, icons, service worker
src/main.tsx, App.tsx      app shell, screens, settings, live regions
src/screens/               Start, Onboarding, Guide, Settings, Privacy
src/components/Wordmark    pixel "EYESIDE" as inline SVG
src/lib/camera.ts          camera start/stop, frame grab, brightness
src/lib/detector.ts        COCO-SSD behind a swappable Detector interface
src/lib/spatial.ts         direction, distance, priority, tunable thresholds
src/lib/announcer.ts       what to say and when
src/lib/speech.ts          priority speech queue (own voice or TalkBack)
src/lib/voice.ts           voice commands
src/lib/gestures.ts        long press, two-finger tap
src/lib/haptics.ts         vibration patterns
src/lib/ai.ts              client for /api/describe
src/lib/i18n.ts            all Urdu, Roman Urdu and English text, 80 object names
src/lib/settings.ts        settings in localStorage
src/lib/overlay.ts         debug boxes
src/lib/wakeLock.ts        keep the screen on
```

## Notes for the team

- **TypeScript is pinned to 5.9.** TypeScript 7 has no JavaScript API, which Vercel uses to compile
  `/api`. The root `tsconfig.json` has compiler options for the same reason (Vercel ignores project
  references).
- **No React StrictMode:** in development it runs effects twice, which would speak every line twice.
- **Test on real video:** two Wikimedia Commons walks (Tehran at night, Madrid by day) played into
  the app as the camera found people, cars and traffic lights at 30–45 ms a frame on a laptop, and
  led to the crowd and unlikely-class fixes.

## Credits

TensorFlow.js and the COCO-SSD model (Google, Apache 2.0) · React and Vite (MIT) · Google Gemini
API · test videos from Wikimedia Commons (*Walking in City Centre of Tehran*, *Calle Preciados
Madrid*, Creative Commons). Wordmark and icons drawn for this project.
