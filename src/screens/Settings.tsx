import { useEffect, useRef } from 'react';
import { SETTING_NAMES, STR, VALUES, show, withValue, type Lang, type Line } from '../lib/i18n';
import type { Contrast, Settings, SpeechSpeed, Verbosity } from '../lib/settings';
import { speak, stopSpeech, warnIfNoUrduVoice } from '../lib/speech';
import { voiceSupported } from '../lib/voice';

const SPEEDS: readonly SpeechSpeed[] = ['slow', 'normal', 'fast'];
const VERBOSITIES: readonly Verbosity[] = ['brief', 'normal', 'detailed'];
const CONTRASTS: readonly Contrast[] = ['auto', 'on', 'off'];

const SPEED_VALUE: Record<SpeechSpeed, Line> = { slow: VALUES.slow, normal: VALUES.normal, fast: VALUES.fast };
const VERBOSITY_VALUE: Record<Verbosity, Line> = {
  brief: VALUES.brief,
  normal: VALUES.normal,
  detailed: VALUES.detailed,
};
const CONTRAST_VALUE: Record<Contrast, Line> = { auto: VALUES.followPhone, on: VALUES.on, off: VALUES.off };

function onOff(value: boolean): Line {
  return value ? VALUES.on : VALUES.off;
}

function nextOf<T>(values: readonly T[], current: T): T {
  return values[(values.indexOf(current) + 1) % values.length];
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

  const switchLanguage = () => {
    const other: Lang = lang === 'ur' ? 'en' : 'ur';
    stopSpeech();
    onChange({ lang: other });
    speak(STR.languageIs, 'system', other);
    if (other === 'ur') warnIfNoUrduVoice();
  };

  const toggleVoice = () => {
    const voice = !settings.voice;
    change({ voice }, withValue(SETTING_NAMES.voice, onOff(voice)));
    if (voice) speak(STR.voiceHint, 'system');
  };

  const speed = nextOf(SPEEDS, settings.speed);
  const verbosity = nextOf(VERBOSITIES, settings.verbosity);
  const contrast = nextOf(CONTRASTS, settings.contrast);

  const speakWith = (talkback: boolean): Line => {
    if (!talkback) return withValue(SETTING_NAMES.speakWith, VALUES.eyesideVoice);
    // Easy to pick by mistake: without TalkBack running, this mode means the app says nothing.
    const line = withValue(SETTING_NAMES.speakWith, VALUES.talkback);
    const note = STR.talkbackSilent;
    return { en: `${line.en}. ${note.en}`, ur: `${line.ur}۔ ${note.ur}`, ro: `${line.ro}. ${note.ro}` };
  };

  const rows: { line: Line; onPress: () => void }[] = [
    { line: STR.languageIs, onPress: switchLanguage },
    {
      line: speakWith(settings.talkback),
      // Confirmed in the new mode: through TalkBack once switched to it, in Eyeside's voice once back.
      onPress: () => change({ talkback: !settings.talkback }, speakWith(!settings.talkback)),
    },
    {
      line: withValue(SETTING_NAMES.speed, SPEED_VALUE[settings.speed]),
      // Spoken at the new speed, since the change applies at once.
      onPress: () => change({ speed }, withValue(SETTING_NAMES.speed, SPEED_VALUE[speed])),
    },
    {
      line: withValue(SETTING_NAMES.verbosity, VERBOSITY_VALUE[settings.verbosity]),
      onPress: () => change({ verbosity }, withValue(SETTING_NAMES.verbosity, VERBOSITY_VALUE[verbosity])),
    },
    {
      line: withValue(SETTING_NAMES.contrast, CONTRAST_VALUE[settings.contrast]),
      onPress: () => change({ contrast }, withValue(SETTING_NAMES.contrast, CONTRAST_VALUE[contrast])),
    },
    {
      line: withValue(SETTING_NAMES.preview, onOff(settings.preview)),
      onPress: () => change({ preview: !settings.preview }, withValue(SETTING_NAMES.preview, onOff(!settings.preview))),
    },
    {
      line: withValue(SETTING_NAMES.vibration, onOff(settings.vibration)),
      onPress: () =>
        change({ vibration: !settings.vibration }, withValue(SETTING_NAMES.vibration, onOff(!settings.vibration))),
    },
    // Hidden where the browser has no speech recognition, so nothing on screen leads nowhere.
    ...(voiceSupported() ? [{ line: withValue(SETTING_NAMES.voice, onOff(settings.voice)), onPress: toggleVoice }] : []),
    {
      line: withValue(SETTING_NAMES.debug, onOff(settings.debug)),
      onPress: () => change({ debug: !settings.debug }, withValue(SETTING_NAMES.debug, onOff(!settings.debug))),
    },
    {
      line: STR.replayIntro,
      onPress: () => {
        stopSpeech();
        onReplayIntro();
      },
    },
    {
      line: STR.privacy,
      onPress: () => {
        stopSpeech();
        onPrivacy();
      },
    },
  ];

  const back = () => {
    stopSpeech();
    onBack();
  };

  return (
    <main className="screen screen-fixed">
      <div className="scroll">
        <h1 className="title" ref={headingRef} tabIndex={-1}>
          {show(STR.settings, lang)}
        </h1>
        <div className="settings-list">
          {rows.map((row, i) => (
            <button key={row.line.en} type="button" className="btn setting" onClick={row.onPress}>
              <span className="tag" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {show(row.line, lang)}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn btn-primary btn-back" onClick={back}>
        {show(STR.back, lang)}
      </button>
    </main>
  );
}
