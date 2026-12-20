import { useEffect, useRef, useState } from 'react';
import { Guide } from './screens/Guide';
import { Onboarding } from './screens/Onboarding';
import { Privacy } from './screens/Privacy';
import { SettingsScreen } from './screens/Settings';
import { Start } from './screens/Start';
import { setVibration, vibrate } from './lib/haptics';
import { prefetchGuide } from './lib/prefetch';
import { loadSettings, RATES, saveSettings, type Settings } from './lib/settings';
import {
  configureSpeech,
  onSpoken,
  unlockSpeech,
  voicesReady,
  warnIfNoUrduVoice,
  type Spoken,
} from './lib/speech';

type Screen = 'start' | 'onboarding' | 'guide' | 'settings' | 'privacy';

/** Settings that the speech and vibration modules read directly. */
function applyToModules(settings: Settings): void {
  configureSpeech({ lang: settings.lang, rate: RATES[settings.speed], screenReader: settings.talkback });
  setVibration(settings.vibration);
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => {
    const loaded = loadSettings();
    applyToModules(loaded);
    return loaded;
  });
  const [screen, setScreen] = useState<Screen>('start');

  // Download the detector and model while the Start screen is up.
  useEffect(() => prefetchGuide(), []);

  useEffect(() => {
    document.documentElement.lang = settings.lang;
    document.documentElement.dir = settings.lang === 'ur' ? 'rtl' : 'ltr';
  }, [settings.lang]);

  // Every button press gets a 30 ms tap, so each action has feedback even before speech starts.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('button')) vibrate('tap');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // No attribute means "follow the phone": styles.css switches on prefers-color-scheme / prefers-contrast.
  useEffect(() => {
    const root = document.documentElement;
    if (settings.contrast === 'on') root.dataset.theme = 'contrast';
    else if (settings.contrast === 'off') root.dataset.theme = 'paper';
    else delete root.dataset.theme;
  }, [settings.contrast]);

  // Applied right here, not in an effect, so a tap handler can change a setting and speak at once
  // (new language, new speed, vibration back on for the confirming tap).
  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    saveSettings(next);
    applyToModules(next);
    setSettings(next);
  };

  const handleStart = (lang: Settings['lang']) => {
    unlockSpeech();
    if (lang !== settings.lang) update({ lang });
    // Start the 5 MB model download now: on a first visit it overlaps the spoken introduction,
    // so the guide is ready sooner. Failures are reported later, by the guide screen.
    void import('./lib/detector')
      .then((m) => m.loadDetector())
      .catch(() => {});
    if (!settings.onboarded) {
      setScreen('onboarding');
      return;
    }
    setScreen('guide');
    if (lang === 'ur') void voicesReady().then(warnIfNoUrduVoice);
  };

  return (
    <>
      {screen === 'start' && <Start onStart={handleStart} />}
      {screen === 'onboarding' && (
        <Onboarding
          lang={settings.lang}
          onLang={(lang) => update({ lang })}
          onTalkBack={(talkback) => update({ talkback })}
          onDone={() => {
            update({ onboarded: true });
            setScreen('guide');
          }}
        />
      )}
      {screen === 'guide' && (
        <Guide
          lang={settings.lang}
          verbosity={settings.verbosity}
          debug={settings.debug}
          preview={settings.preview}
          voice={settings.voice}
          talkback={settings.talkback}
          onLang={(lang) => update({ lang })}
          onSettings={() => setScreen('settings')}
        />
      )}
      {screen === 'settings' && (
        <SettingsScreen
          settings={settings}
          onChange={update}
          onPrivacy={() => setScreen('privacy')}
          onReplayIntro={() => setScreen('onboarding')}
          onBack={() => setScreen('guide')}
        />
      )}
      {screen === 'privacy' && <Privacy lang={settings.lang} onBack={() => setScreen('settings')} />}
      <LiveRegions />
    </>
  );
}

/** Every spoken line also goes here as text, so TalkBack users get it too. Hazards use the assertive region. */
function LiveRegions() {
  const [polite, setPolite] = useState<(Spoken & { id: number }) | null>(null);
  const [assertive, setAssertive] = useState<(Spoken & { id: number }) | null>(null);
  const seq = useRef(0);

  useEffect(
    () =>
      onSpoken((spoken) => {
        const entry = { ...spoken, id: ++seq.current };
        if (spoken.priority === 'hazard') setAssertive(entry);
        else setPolite(entry);
      }),
    [],
  );

  // A fresh key replaces the node, so a repeated identical line is still announced.
  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {polite && (
          <p key={polite.id} lang={polite.lang}>
            {polite.text}
          </p>
        )}
      </div>
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {assertive && (
          <p key={assertive.id} lang={assertive.lang}>
            {assertive.text}
          </p>
        )}
      </div>
    </>
  );
}
