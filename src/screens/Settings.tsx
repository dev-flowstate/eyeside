import { useEffect, useRef, type ReactNode } from 'react';
import { LANG_NAMES, SETTING_NAMES, STR, VALUES, show, withValue, type Lang, type Line } from '../lib/i18n';
import type { Contrast, Settings, SpeechSpeed, Verbosity } from '../lib/settings';
import { speak, stopSpeech, warnIfNoUrduVoice } from '../lib/speech';
import { voiceSupported } from '../lib/voice';

interface Option<T> {
  value: T;
  label: Line;
}

const SPEEDS: Option<SpeechSpeed>[] = [
  { value: 'slow', label: VALUES.slow },
  { value: 'normal', label: VALUES.normal },
  { value: 'fast', label: VALUES.fast },
];
const VERBOSITIES: Option<Verbosity>[] = [
  { value: 'brief', label: VALUES.brief },
  { value: 'normal', label: VALUES.normal },
  { value: 'detailed', label: VALUES.detailed },
];
const CONTRASTS: Option<Contrast>[] = [
  { value: 'auto', label: VALUES.followPhone },
  { value: 'on', label: VALUES.on },
  { value: 'off', label: VALUES.off },
];
const SPEAK_WITH: Option<boolean>[] = [
  { value: false, label: VALUES.eyesideVoice },
  { value: true, label: VALUES.talkback },
];
// Each language's name is written in that language, so both stay readable whichever is chosen.
const LANGS: Lang[] = ['ur', 'en'];

function onOff(value: boolean): Line {
  return value ? VALUES.on : VALUES.off;
}

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onReplayIntro: () => void;
  onPrivacy: () => void;
  onBack: () => void;
}

export function SettingsScreen({ settings, onChange, onReplayIntro, onPrivacy, onBack }: Props) {
  const { lang } = settings;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    speak(STR.settings, 'system');
  }, []);

  /** Saves the change, then says the new value: every control confirms itself without looking. */
  const change = (patch: Partial<Settings>, said: Line) => {
    stopSpeech();
    onChange(patch);
    speak(said, 'system');
  };

  const pickLanguage = (next: Lang) => {
    stopSpeech();
    if (next !== lang) onChange({ lang: next });
    speak(STR.languageIs, 'system', next);
    if (next === 'ur') warnIfNoUrduVoice();
  };

  const toggleVoice = () => {
    const voice = !settings.voice;
    change({ voice }, withValue(SETTING_NAMES.voice, onOff(voice)));
    if (voice) speak(STR.voiceHint, 'system');
  };

  const pickSpeakWith = (talkback: boolean) => {
    const said = withValue(SETTING_NAMES.speakWith, talkback ? VALUES.talkback : VALUES.eyesideVoice);
    // Easy to pick by mistake: without TalkBack running, this mode means the app says nothing.
    const note = STR.talkbackSilent;
    change(
      { talkback },
      talkback ? { en: `${said.en}. ${note.en}`, ur: `${said.ur}۔ ${note.ur}`, ro: `${said.ro}. ${note.ro}` } : said,
    );
  };

  const toggles: { name: Line; on: boolean; onPress: () => void }[] = [
    {
      name: SETTING_NAMES.preview,
      on: settings.preview,
      onPress: () => change({ preview: !settings.preview }, withValue(SETTING_NAMES.preview, onOff(!settings.preview))),
    },
    {
      name: SETTING_NAMES.vibration,
      on: settings.vibration,
      onPress: () =>
        change({ vibration: !settings.vibration }, withValue(SETTING_NAMES.vibration, onOff(!settings.vibration))),
    },
    // Hidden where the browser has no speech recognition, so nothing on screen leads nowhere.
    ...(voiceSupported() ? [{ name: SETTING_NAMES.voice, on: settings.voice, onPress: toggleVoice }] : []),
    {
      name: SETTING_NAMES.debug,
      on: settings.debug,
      onPress: () => change({ debug: !settings.debug }, withValue(SETTING_NAMES.debug, onOff(!settings.debug))),
    },
  ];

  const back = () => {
    stopSpeech();
    onBack();
  };

  return (
    <main className="screen screen-fixed">
      <header className="screen-head">
        <button type="button" className="btn btn-primary pill head-back" onClick={back}>
          <BackArrow lang={lang} />
          {show(STR.back, lang)}
        </button>
        <h1 className="title" ref={headingRef} tabIndex={-1}>
          {show(STR.settings, lang)}
        </h1>
      </header>

      <div className="scroll">
        <Group name={SETTING_NAMES.language} lang={lang}>
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              className="btn choice"
              lang={l}
              dir={l === 'ur' ? 'rtl' : 'ltr'}
              aria-pressed={lang === l}
              onClick={() => pickLanguage(l)}
            >
              {LANG_NAMES[l]}
            </button>
          ))}
        </Group>

        <Choices
          name={SETTING_NAMES.speakWith}
          options={SPEAK_WITH}
          value={settings.talkback}
          lang={lang}
          onPick={pickSpeakWith}
        />
        {settings.talkback && <p className="setting-warn">{show(STR.talkbackSilent, lang)}</p>}

        <Choices
          name={SETTING_NAMES.speed}
          options={SPEEDS}
          value={settings.speed}
          lang={lang}
          onPick={(speed, label) => change({ speed }, withValue(SETTING_NAMES.speed, label))}
        />
        <Choices
          name={SETTING_NAMES.verbosity}
          options={VERBOSITIES}
          value={settings.verbosity}
          lang={lang}
          onPick={(verbosity, label) => change({ verbosity }, withValue(SETTING_NAMES.verbosity, label))}
        />
        <Choices
          name={SETTING_NAMES.contrast}
          options={CONTRASTS}
          value={settings.contrast}
          lang={lang}
          onPick={(contrast, label) => change({ contrast }, withValue(SETTING_NAMES.contrast, label))}
        />

        <div className="toggle-list">
          {toggles.map((t) => (
            <button key={t.name.en} type="button" className="btn toggle" aria-pressed={t.on} onClick={t.onPress}>
              <span>{show(t.name, lang)}</span>
              <span className="switch" aria-hidden="true">
                {show(onOff(t.on), lang)}
              </span>
            </button>
          ))}
        </div>

        <div className="toggle-list">
          <button
            type="button"
            className="btn toggle"
            onClick={() => {
              stopSpeech();
              onReplayIntro();
            }}
          >
            {show(STR.replayIntro, lang)}
          </button>
          <button
            type="button"
            className="btn toggle"
            onClick={() => {
              stopSpeech();
              onPrivacy();
            }}
          >
            {show(STR.privacy, lang)}
          </button>
        </div>
      </div>
    </main>
  );
}

/** A labelled row of buttons. Screen readers hear the group name, then each button as pressed or not. */
function Group({ name, lang, children }: { name: Line; lang: Lang; children: ReactNode }) {
  const id = `group-${name.en.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section className="setting-group">
      <h2 className="setting-name" id={id}>
        {show(name, lang)}
      </h2>
      <div className="choices" role="group" aria-labelledby={id}>
        {children}
      </div>
    </section>
  );
}

function Choices<T extends string | boolean>({
  name,
  options,
  value,
  lang,
  onPick,
}: {
  name: Line;
  options: Option<T>[];
  value: T;
  lang: Lang;
  onPick: (value: T, label: Line) => void;
}) {
  return (
    <Group name={name} lang={lang}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          className="btn choice"
          aria-pressed={o.value === value}
          onClick={() => onPick(o.value, o.label)}
        >
          {show(o.label, lang)}
        </button>
      ))}
    </Group>
  );
}

/** Points the way "back" reads: left in English, right in Urdu. */
export function BackArrow({ lang }: { lang: Lang }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false">
      <path
        d={lang === 'ur' ? 'M4 12h15M13 6l6 6-6 6' : 'M20 12H5M11 6l-6 6 6 6'}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
