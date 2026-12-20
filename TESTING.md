# Eyeside phone test checklist

Run on a normal Android phone in Chrome, from the deployed Vercel link. Tick each line only after it
passes on the phone, not in a desktop browser.

**Before you start:** install the Urdu voice (Settings → Text-to-speech output → Speech Services by
Google → Install voice data → Urdu (Pakistan)); make sure `GEMINI_API_KEY` and `GEMINI_MODEL` are set
in Vercel and the site was redeployed after setting them.

To start fresh (first-visit flow), clear the site's data: Chrome → ⋮ → Settings → Site settings →
All sites → your Vercel address → Clear & reset.

## From the spec

- [ ] **Fresh link, TalkBack off.** Open the link from WhatsApp. The giant Start button appears; nothing
      is spoken until it is tapped.
- [ ] **Fresh link, TalkBack on.** Same link with TalkBack on. Every button can be reached by swiping
      and activated by double tap. Answer **Yes** to "Do you use TalkBack?": from then on only
      TalkBack's voice is heard, never two voices at once.
- [ ] **First tap unlocks speech; Urdu voice used.** After Start, the language question is spoken.
      With the Urdu voice installed, Urdu is spoken in Urdu (not Roman Urdu with an English accent).
- [ ] **Walking toward a chair.** Stand 5 m from a chair, walk slowly toward it. You hear far, near and
      close once each ("کرسی، سامنے، دور" → "قریب" → "بالکل قریب"), and the vibration grows
      (none, short, double).
- [ ] **A person stepping in front interrupts.** While another line is being spoken, someone steps
      close in front: "Aadmi, saamne, bilkul qareeb" cuts in at once, with a long triple buzz.
- [ ] **No spoken spam standing still.** Stand still in a busy room for 30 s: a few alerts at first,
      then quiet.
- [ ] **Describe and Read under 5 s on Wi-Fi**, in the chosen language. Describe mentions obstacles
      first, with clock directions.
- [ ] **Rs 500 / Rs 1000 note.** Read says "پانچ سو روپے کا نوٹ" / "Five hundred rupee note" (and the
      same for 1000).
- [ ] **Medicine box.** Read gives the name, strength and expiry date, then the doctor line.
- [ ] **Airplane mode.** After opening the guide once with internet: turn on airplane mode, reopen
      Eyeside. Live alerts still work; Describe says there is no internet.
- [ ] **Switching tabs stops the camera.** Switch to WhatsApp: the camera light goes off. Come back:
      "Getting ready", "Ready", and alerts resume.

## Added during the build

- [ ] **Install.** Chrome ⋮ → Add to Home screen / Install app. Opens full screen from the eye icon.
- [ ] **Gestures (TalkBack off).** Double tap anywhere = Describe; long press = Read; two-finger tap =
      Pause/Start. A single tap on Read or Pause acts after a short moment.
- [ ] **Voice commands.** Settings → Voice commands: on, allow the microphone. Say "batao", "ruko",
      "chalo", "English". Note whether the phone beeps on every restart of listening.
- [ ] **Settings.** Every row speaks its new value. Speech speed changes immediately; Vibration off
      stops all buzzing; Camera picture off keeps alerts coming.
- [ ] **High contrast.** Turn on the phone's dark mode: Eyeside turns black and yellow. Settings →
      High contrast cycles follows phone / on / off.
- [ ] **Low light.** Cover the camera: "Roshni kam hai" once, not repeated within 20 s.
- [ ] **Camera taken away.** Open the phone's camera app, come back: either the camera restarts or
      "Camera band ho gaya" with a Try again button.
- [ ] **Camera refused.** Block the camera for the site, reload: the steps to allow it are spoken and
      shown, with Try again.
- [ ] **No Urdu voice** (if you have such a phone): the notice is spoken once, then Roman Urdu; far
      objects are "faasle par", never "door".
- [ ] **Debug boxes** (Settings): boxes and labels follow objects on the camera picture.
- [ ] **Busy.** Press Describe more than 10 times in a minute: "Abhi masroof hai…".

## Tuning while testing

Add to the address, then reload: `?near=0.25&close=0.5&score=0.5&dark=30`. Write down the values that
work best on your phone and we make them the defaults in `src/lib/spatial.ts`.
