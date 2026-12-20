import type { Direction, Distance } from './spatial';

export type Lang = 'ur' | 'en';

/**
 * One message in every form the app needs:
 * - en: English.
 * - ur: Urdu script. Shown on screen, and spoken when the phone has an Urdu voice.
 * - ro: Roman Urdu. Spoken by an English voice when the phone has no Urdu voice,
 *   because an English voice cannot read Urdu script.
 */
export interface Line {
  en: string;
  ur: string;
  ro: string;
}

/** Text to show on screen in the chosen language. */
export function show(line: Line, lang: Lang): string {
  return lang === 'ur' ? line.ur : line.en;
}

/** Each language's name written in that language, for the language buttons. */
export const LANG_NAMES: Record<Lang, string> = { ur: 'اردو', en: 'English' };

export const STR = {
  // ---------- Start screen ----------
  // The one-line pitch, shown under the wordmark for judges and first-time visitors.
  pitch: {
    en: 'A guide for people who can’t see. Opens from a WhatsApp link and speaks Urdu.',
    ur: 'ان لوگوں کے لیے رہنما جو دیکھ نہیں سکتے۔ واٹس ایپ لنک سے کھلتا ہے اور اردو بولتا ہے۔',
    ro: 'Un logon ke liye rehnuma jo dekh nahin sakte. WhatsApp link se khulta hai aur Urdu bolta hai.',
  },

  // The two buttons on the Start screen: one tap picks the language and starts.
  startInUrdu: { en: 'Start in Urdu', ur: 'اردو میں شروع کریں', ro: 'Urdu mein shuru karein' },
  startInEnglish: { en: 'Start in English', ur: 'انگریزی میں شروع کریں', ro: 'English mein shuru karein' },

  // ---------- Onboarding ----------
  chooseLanguage: {
    en: 'Choose language',
    ur: 'زبان چنیں',
    ro: 'Zabaan chunein',
  },
  // Spoken twice on the language screen: the Urdu half in Urdu, the English half in English.
  langPrompt: {
    en: 'For English, press the bottom button.',
    ur: 'اردو کے لیے اوپر والا بٹن دبائیں۔',
    ro: 'Urdu ke liye ooper wala button dabayein.',
  },
  introWhat: {
    en: 'Eyeside tells you what is around you. Hold your phone with the back camera facing ahead. Eyeside will say what is in front of you, its clock direction, with 12 o\'clock straight ahead, and how many steps away it is. Press Describe to hear about the whole scene. Press Read to hear writing, bank notes and medicine boxes.',
    ur: 'آئی سائیڈ آپ کو بتاتا ہے کہ آپ کے آس پاس کیا ہے۔ فون کو اس طرح پکڑیں کہ پچھلا کیمرہ سامنے کی طرف ہو۔ آئی سائیڈ بتائے گا کہ سامنے کیا ہے، گھڑی کے حساب سے کس طرف ہے، بارہ بجے بالکل سامنے، اور کتنے قدم دور ہے۔ پورا منظر سننے کے لیے "بتاؤ" دبائیں۔ لکھائی، نوٹ اور دوائی کے ڈبے سننے کے لیے "پڑھو" دبائیں۔',
    ro: 'Eyeside aap ko batata hai ke aap ke aas paas kya hai. Phone ko is tarah pakrein ke pichhla camera saamne ki taraf ho. Eyeside batayega ke saamne kya hai, ghari ke hisaab se kis taraf hai, baarah baje bilkul saamne, aur kitne qadam door hai. Poora manzar sunne ke liye Batao dabayein. Likhai, note aur dawai ke dabbe sunne ke liye Parho dabayein.',
  },
  introSafety: {
    en: 'Eyeside is a helper. Keep using your cane or a guide.',
    ur: 'آئی سائیڈ صرف ایک مددگار ہے۔ اپنی چھڑی یا کسی ساتھی کا سہارا لیتے رہیں۔',
    ro: 'Eyeside sirf ek madadgaar hai. Apni chhari ya kisi saathi ka sahara lete rahein.',
  },
  introPrivacy: {
    en: 'Video stays on your phone. Only when you press Describe or Read is one photo sent to Google’s Gemini AI to answer you. Eyeside itself saves nothing.',
    ur: 'ویڈیو آپ کے فون پر ہی رہتی ہے۔ صرف "بتاؤ" یا "پڑھو" دبانے پر ایک تصویر جواب کے لیے گوگل کے جیمنائی اے آئی کو جاتی ہے۔ آئی سائیڈ خود کچھ محفوظ نہیں کرتا۔',
    ro: 'Video aap ke phone par hi rehti hai. Sirf Batao ya Parho dabane par ek tasveer jawab ke liye Google ke Gemini AI ko jaati hai. Eyeside khud kuch mehfooz nahin karta.',
  },
  introHint: {
    en: 'Press the big button at the bottom to continue. The Repeat button is just above it.',
    ur: 'آگے بڑھنے کے لیے نیچے والا بڑا بٹن دبائیں۔ اس کے اوپر "دوبارہ سنیں" کا بٹن ہے۔',
    ro: 'Aage barhne ke liye neeche wala bara button dabayein. Us ke ooper Dobara sunein ka button hai.',
  },
  // Last line of the single introduction screen, which also turns the camera on.
  introStart: {
    en: 'Press the big yellow button to turn on the camera. Chrome will then ask for camera permission: choose Allow. If you use TalkBack, press the button at the very bottom instead. The Repeat button is at the top.',
    ur: 'کیمرہ کھولنے کے لیے بڑا پیلا بٹن دبائیں۔ پھر کروم کیمرے کی اجازت مانگے گا، تو "Allow" یعنی "اجازت دیں" چنیں۔ اگر آپ ٹاک بیک استعمال کرتے ہیں تو سب سے نیچے والا بٹن دبائیں۔ "دوبارہ سنیں" کا بٹن اوپر ہے۔',
    ro: 'Camera kholne ke liye bara peela button dabayein. Phir Chrome camera ki ijazat maangega, to Allow yaani Ijazat dein chunein. Agar aap TalkBack istemal karte hain to sab se neeche wala button dabayein. Dobara sunein ka button ooper hai.',
  },
  withTalkBack: { en: 'Turn on with TalkBack', ur: 'ٹاک بیک کے ساتھ کھولیں', ro: 'TalkBack ke saath kholein' },
  next: { en: 'Next', ur: 'آگے', ro: 'Aage' },
  repeat: { en: 'Repeat', ur: 'دوبارہ سنیں', ro: 'Dobara sunein' },
  cameraExplain: {
    en: 'Eyeside needs the camera to see for you. Press the big button at the bottom. Chrome will then ask for camera permission: choose Allow. If you cannot find it, ask someone to help you this one time.',
    ur: 'آئی سائیڈ کو آپ کی آنکھ بننے کے لیے کیمرہ چاہیے۔ نیچے والا بڑا بٹن دبائیں۔ پھر کروم کیمرے کی اجازت مانگے گا، تو "Allow" یعنی "اجازت دیں" چنیں۔ اگر نہ ملے تو صرف اس ایک بار کسی سے مدد لے لیں۔',
    ro: 'Eyeside ko aap ki aankh banne ke liye camera chahiye. Neeche wala bara button dabayein. Phir Chrome camera ki ijazat maangega, to Allow yaani Ijazat dein chunein. Agar na mile to sirf is ek baar kisi se madad le lein.',
  },
  turnOnCamera: { en: 'Turn on camera', ur: 'کیمرہ کھولیں', ro: 'Camera kholein' },
  // On a computer with no camera: opens ?demo, where sample objects move around the dial.
  seeDemo: { en: 'See a demo without a camera', ur: 'کیمرے کے بغیر نمونہ دیکھیں', ro: 'Camere ke baghair namoona dekhein' },
  // Asked once, after the language. Spoken by both TalkBack and Eyeside this one time.
  talkbackQuestion: {
    en: 'Do you use TalkBack, the phone’s screen reader? Choose yes only if TalkBack is on now, otherwise Eyeside will stay silent. Top button: yes. Bottom button: no.',
    ur: 'کیا آپ ٹاک بیک استعمال کرتے ہیں، یعنی فون کا اسکرین ریڈر؟ ہاں صرف تب چنیں جب ٹاک بیک ابھی چل رہا ہو، ورنہ آئی سائیڈ خاموش رہے گا۔ ہاں کے لیے اوپر والا بٹن، نہیں کے لیے نیچے والا بٹن دبائیں۔',
    ro: 'Kya aap TalkBack istemal karte hain, yaani phone ka screen reader? Haan sirf tab chunein jab TalkBack abhi chal raha ho, warna Eyeside khamosh rahega. Haan ke liye ooper wala button, nahin ke liye neeche wala button dabayein.',
  },
  talkbackTitle: {
    en: 'Do you use TalkBack?',
    ur: 'کیا آپ ٹاک بیک استعمال کرتے ہیں؟',
    ro: 'Kya aap TalkBack istemal karte hain?',
  },
  yes: { en: 'Yes', ur: 'ہاں', ro: 'Haan' },
  // Under the Yes button and on the Settings row: TalkBack mode mutes Eyeside's own voice.
  talkbackOnly: { en: 'Only if TalkBack is on', ur: 'صرف اگر ٹاک بیک چل رہا ہو', ro: 'Sirf agar TalkBack chal raha ho' },
  talkbackSilent: {
    en: 'Eyeside is silent unless TalkBack is on.',
    ur: 'ٹاک بیک بند ہو تو آئی سائیڈ خاموش رہتا ہے۔',
    ro: 'TalkBack band ho to Eyeside khamosh rehta hai.',
  },
  no: { en: 'No', ur: 'نہیں', ro: 'Nahin' },
  talkbackOn: {
    en: 'Eyeside will speak through TalkBack.',
    ur: 'آئی سائیڈ اب ٹاک بیک کے ذریعے بولے گا۔',
    ro: 'Eyeside ab TalkBack ke zariye bolega.',
  },
  noUrduVoice: {
    en: 'This phone has no Urdu voice, so Urdu will be spoken with an English voice. To fix this, install the Urdu voice in your phone’s text-to-speech settings.',
    ur: 'اس فون میں اردو آواز نہیں ملی، اس لیے اردو انگریزی آواز میں بولی جائے گی۔ بہتر آواز کے لیے فون کی ٹیکسٹ ٹو اسپیچ سیٹنگز میں اردو آواز انسٹال کریں۔',
    ro: 'Is phone mein Urdu awaaz nahin mili, is liye Urdu angrezi awaaz mein boli jaayegi. Behtar awaaz ke liye phone ki text to speech settings mein Urdu awaaz install karein.',
  },

  // ---------- Guide ----------
  gettingReady: { en: 'Getting ready', ur: 'تیار ہو رہا ہے', ro: 'Tayyar ho raha hai' },
  ready: { en: 'Ready', ur: 'تیار', ro: 'Tayyar' },
  describe: { en: 'Describe', ur: 'بتاؤ', ro: 'Batao' },
  read: { en: 'Read', ur: 'پڑھو', ro: 'Parho' },
  pause: { en: 'Pause', ur: 'رکو', ro: 'Ruko' },
  resume: { en: 'Start', ur: 'چلو', ro: 'Chalo' },
  paused: { en: 'Paused', ur: 'رک گیا', ro: 'Ruk gaya' },
  looking: { en: 'Looking', ur: 'دیکھ رہا ہوں', ro: 'Dekh raha hoon' },
  cameraOff: {
    en: 'The camera is off. Press Start first.',
    ur: 'کیمرہ بند ہے۔ پہلے "چلو" دبائیں۔',
    ro: 'Camera band hai. Pehle Chalo dabayein.',
  },
  cameraDenied: {
    en: 'Camera permission is off. Tap the icon to the left of the web address, open Permissions, turn on Camera, then press Try again. Ask someone to help if needed.',
    ur: 'کیمرے کی اجازت بند ہے۔ ویب ایڈریس کے بائیں طرف والے نشان کو دبائیں، Permissions کھولیں، Camera آن کریں، پھر "دوبارہ کوشش کریں" دبائیں۔ ضرورت ہو تو کسی سے مدد لے لیں۔',
    ro: 'Camere ki ijazat band hai. Web address ke baayen taraf wale nishaan ko dabayein, Permissions kholein, Camera on karein, phir Dobara koshish karein dabayein. Zaroorat ho to kisi se madad le lein.',
  },
  cameraNotFound: {
    en: 'No camera was found on this phone.',
    ur: 'اس فون میں کوئی کیمرہ نہیں ملا۔',
    ro: 'Is phone mein koi camera nahin mila.',
  },
  cameraBusy: {
    en: 'Another app is using the camera. Close that app, then press Try again.',
    ur: 'کیمرہ کسی اور ایپ میں استعمال ہو رہا ہے۔ وہ ایپ بند کریں، پھر "دوبارہ کوشش کریں" دبائیں۔',
    ro: 'Camera kisi aur app mein istemal ho raha hai. Woh app band karein, phir Dobara koshish karein dabayein.',
  },
  cameraUnsupported: {
    en: 'This browser cannot open the camera. Open the Eyeside link in Chrome.',
    ur: 'یہ براؤزر کیمرہ نہیں کھول سکتا۔ آئی سائیڈ کا لنک کروم میں کھولیں۔',
    ro: 'Yeh browser camera nahin khol sakta. Eyeside ka link Chrome mein kholein.',
  },
  cameraFailed: {
    en: 'The camera could not start. Press Try again.',
    ur: 'کیمرہ شروع نہیں ہو سکا۔ "دوبارہ کوشش کریں" دبائیں۔',
    ro: 'Camera shuru nahin ho saka. Dobara koshish karein dabayein.',
  },
  cameraLost: {
    en: 'The camera stopped. Press Try again.',
    ur: 'کیمرہ بند ہو گیا۔ "دوبارہ کوشش کریں" دبائیں۔',
    ro: 'Camera band ho gaya. Dobara koshish karein dabayein.',
  },
  tryAgain: { en: 'Try again', ur: 'دوبارہ کوشش کریں', ro: 'Dobara koshish karein' },
  tooDark: { en: 'It is too dark.', ur: 'روشنی کم ہے۔', ro: 'Roshni kam hai.' },
  aiBusy: {
    en: 'Busy right now, please try again in a moment.',
    ur: 'ابھی مصروف ہے، تھوڑی دیر بعد دوبارہ کوشش کریں۔',
    ro: 'Abhi masroof hai, thori der baad dobara koshish karein.',
  },
  aiOffline: {
    en: 'No internet. Describe and Read need the internet, but live alerts still work.',
    ur: 'انٹرنیٹ نہیں ہے۔ "بتاؤ" اور "پڑھو" کے لیے انٹرنیٹ چاہیے، لیکن لائیو الرٹ چلتے رہیں گے۔',
    ro: 'Internet nahin hai. Batao aur Parho ke liye internet chahiye, lekin live alert chalte rahenge.',
  },
  aiFailed: {
    en: 'Could not get an answer. Please try again.',
    ur: 'جواب نہیں مل سکا۔ دوبارہ کوشش کریں۔',
    ro: 'Jawab nahin mil saka. Dobara koshish karein.',
  },
  modelFailed: {
    en: 'Live alerts could not start. Describe and Read still work. To try again, press Pause, then Start.',
    ur: 'لائیو الرٹ شروع نہیں ہو سکے۔ "بتاؤ" اور "پڑھو" پھر بھی کام کریں گے۔ دوبارہ کوشش کے لیے "رکو" اور پھر "چلو" دبائیں۔',
    ro: 'Live alert shuru nahin ho sake. Batao aur Parho phir bhi kaam karenge. Dobara koshish ke liye Ruko aur phir Chalo dabayein.',
  },

  // ---------- Settings ----------
  settings: { en: 'Settings', ur: 'سیٹنگز', ro: 'Settings' },
  // Shows the current value; pressing it switches to the other language.
  languageIs: { en: 'Language: English', ur: 'زبان: اردو', ro: 'Zabaan: Urdu' },
  replayIntro: {
    en: 'Replay introduction',
    ur: 'تعارف دوبارہ سنیں',
    ro: 'Taaruf dobara sunein',
  },
  back: { en: 'Back', ur: 'واپس', ro: 'Wapas' },

  // ---------- Voice commands ----------
  voiceHint: {
    en: 'Say Describe, Read, Stop or Start.',
    ur: 'بولیں: بتاؤ، پڑھو، رکو یا چلو۔',
    ro: 'Bolein: Batao, Parho, Ruko ya Chalo.',
  },
  voiceGaveUp: {
    en: 'Voice commands have stopped. The buttons still work.',
    ur: 'آواز سے حکم بند ہو گئے ہیں۔ بٹن کام کرتے رہیں گے۔',
    ro: 'Awaaz se hukm band ho gaye hain. Button kaam karte rahenge.',
  },

  // ---------- Privacy page ----------
  privacy: { en: 'Privacy', ur: 'رازداری', ro: 'Raazdari' },
  privacyAccount: {
    en: 'No account and no personal details are needed or collected.',
    ur: 'کوئی اکاؤنٹ نہیں، اور کوئی ذاتی معلومات نہیں لی جاتیں۔',
    ro: 'Koi account nahin, aur koi zaati maloomat nahin li jaatein.',
  },
  privacyVideo: {
    en: 'The camera video is processed on this phone. It is never saved or uploaded.',
    ur: 'کیمرے کی ویڈیو اسی فون پر دیکھی جاتی ہے۔ یہ نہ محفوظ ہوتی ہے نہ کہیں بھیجی جاتی ہے۔',
    ro: 'Camere ki video isi phone par dekhi jaati hai. Yeh na mehfooz hoti hai na kahin bheji jaati hai.',
  },
  privacyPhoto: {
    en: 'Only when you press Describe or Read, one photo goes through our server to Google’s Gemini AI for an answer. Our server does not log, save or keep it.',
    ur: 'صرف "بتاؤ" یا "پڑھو" دبانے پر ایک تصویر ہمارے سرور کے ذریعے جواب کے لیے گوگل کے جیمنائی اے آئی کو جاتی ہے۔ ہمارا سرور یہ تصویر نہ محفوظ کرتا ہے، نہ اپنے پاس رکھتا ہے۔',
    ro: 'Sirf Batao ya Parho dabane par ek tasveer hamare server ke zariye jawab ke liye Google ke Gemini AI ko jaati hai. Hamara server yeh tasveer na mehfooz karta hai, na apne paas rakhta hai.',
  },
  privacyGoogle: {
    en: 'Google’s free-tier terms apply to that one photo, and Google may use it to improve its services.',
    ur: 'اس ایک تصویر پر گوگل کی مفت سروس کی شرائط لاگو ہوتی ہیں، اور گوگل اسے اپنی سروس بہتر بنانے کے لیے استعمال کر سکتا ہے۔',
    ro: 'Us ek tasveer par Google ki muft service ki sharait laagu hoti hain, aur Google use apni service behtar banane ke liye istemal kar sakta hai.',
  },
  privacyVoice: {
    en: 'Voice commands are off unless you turn them on. They use Chrome’s speech recognition, which sends what you say to Google to turn it into text.',
    ur: 'آواز سے حکم تب تک بند رہتے ہیں جب تک آپ انہیں آن نہ کریں۔ یہ کروم کی اسپیچ ریکگنیشن استعمال کرتے ہیں، جو آپ کی آواز کو لکھائی میں بدلنے کے لیے گوگل کو بھیجتی ہے۔',
    ro: 'Awaaz se hukm tab tak band rehte hain jab tak aap inhein on na karein. Yeh Chrome ki speech recognition istemal karte hain, jo aap ki awaaz ko likhai mein badalne ke liye Google ko bhejti hai.',
  },
  privacyDevice: {
    en: 'No analytics or other outside code can see the camera. Your settings stay on this phone.',
    ur: 'کوئی اینالیٹکس یا باہر کا کوڈ کیمرہ نہیں دیکھ سکتا۔ آپ کی سیٹنگز اسی فون پر رہتی ہیں۔',
    ro: 'Koi analytics ya bahar ka code camera nahin dekh sakta. Aap ki settings isi phone par rehti hain.',
  },
} satisfies Record<string, Line>;

// ---------- Settings rows: "Name: value" ----------

export const SETTING_NAMES = {
  language: { en: 'Language', ur: 'زبان', ro: 'Zabaan' },
  speakWith: { en: 'Speaks with', ur: 'کس آواز میں بولے', ro: 'Kis awaaz mein bole' },
  speed: { en: 'Speech speed', ur: 'بولنے کی رفتار', ro: 'Bolne ki raftaar' },
  verbosity: { en: 'How much it talks', ur: 'کتنا بولے', ro: 'Kitna bole' },
  contrast: { en: 'High contrast', ur: 'ہائی کنٹراسٹ', ro: 'High contrast' },
  preview: { en: 'Camera picture', ur: 'کیمرے کی تصویر', ro: 'Camere ki tasveer' },
  vibration: { en: 'Vibration', ur: 'وائبریشن', ro: 'Vibration' },
  voice: { en: 'Voice commands', ur: 'آواز سے حکم', ro: 'Awaaz se hukm' },
  debug: { en: 'Debug boxes', ur: 'ڈیبگ خانے', ro: 'Debug khaane' },
} satisfies Record<string, Line>;

export const VALUES = {
  on: { en: 'on', ur: 'آن', ro: 'on' },
  off: { en: 'off', ur: 'بند', ro: 'band' },
  slow: { en: 'slow', ur: 'آہستہ', ro: 'aahista' },
  normal: { en: 'normal', ur: 'عام', ro: 'aam' },
  fast: { en: 'fast', ur: 'تیز', ro: 'tez' },
  brief: { en: 'brief', ur: 'کم', ro: 'kam' },
  detailed: { en: 'detailed', ur: 'زیادہ', ro: 'zyada' },
  followPhone: { en: 'follows phone', ur: 'فون کے مطابق', ro: 'phone ke mutabiq' },
  eyesideVoice: { en: 'Eyeside voice', ur: 'آئی سائیڈ کی آواز', ro: 'Eyeside ki awaaz' },
  talkback: { en: 'TalkBack', ur: 'ٹاک بیک', ro: 'TalkBack' },
} satisfies Record<string, Line>;

export function withValue(name: Line, value: Line): Line {
  return { en: `${name.en}: ${value.en}`, ur: `${name.ur}: ${value.ur}`, ro: `${name.ro}: ${value.ro}` };
}

// ---------- Live alerts: "Chair, 11 o'clock, 3 steps" / "Kursi, gyarah baje, teen qadam" ----------

export const DIRECTIONS: Record<Direction, Line> = {
  9: { en: "9 o'clock", ur: 'نو بجے', ro: 'nau baje' },
  10: { en: "10 o'clock", ur: 'دس بجے', ro: 'das baje' },
  11: { en: "11 o'clock", ur: 'گیارہ بجے', ro: 'gyarah baje' },
  12: { en: "12 o'clock", ur: 'بارہ بجے', ro: 'baarah baje' },
  1: { en: "1 o'clock", ur: 'ایک بجے', ro: 'aik baje' },
  2: { en: "2 o'clock", ur: 'دو بجے', ro: 'do baje' },
  3: { en: "3 o'clock", ur: 'تین بجے', ro: 'teen baje' },
};

/** Short form for the on-screen dial. */
export const CLOCK_SHORT: Record<Direction, string> = { 9: '9', 10: '10', 11: '11', 12: '12', 1: '1', 2: '2', 3: '3' };

const UR_NUMBERS = ['', 'ایک', 'دو', 'تین', 'چار', 'پانچ', 'چھ', 'سات', 'آٹھ', 'نو', 'دس', 'گیارہ', 'بارہ', 'تیرہ', 'چودہ', 'پندرہ'];
const RO_NUMBERS = ['', 'aik', 'do', 'teen', 'chaar', 'paanch', 'chhe', 'saat', 'aath', 'nau', 'das', 'gyarah', 'baarah', 'terah', 'chaudah', 'pandrah'];

/** "3 steps" / "تین قدم" / "teen qadam". */
export function stepsLine(steps: number): Line {
  const n = Math.max(1, Math.min(UR_NUMBERS.length - 1, Math.round(steps)));
  return {
    en: n === 1 ? '1 step' : `${n} steps`,
    ur: `${UR_NUMBERS[n]} قدم`,
    ro: `${RO_NUMBERS[n]} qadam`,
  };
}

export const DISTANCES: Record<Distance, Line> = {
  // Not "door" in Roman Urdu: the English voice that reads Roman Urdu would say the English word "door".
  far: { en: 'far', ur: 'دور', ro: 'faasle par' },
  near: { en: 'near', ur: 'قریب', ro: 'qareeb' },
  close: { en: 'close', ur: 'بالکل قریب', ro: 'bilkul qareeb' },
};

/** All 80 COCO-SSD classes. Everyday Pakistani words where there is one, English loanwords where that is what people say. */
export const OBJECTS: Record<string, Line> = {
  person: { en: 'Person', ur: 'آدمی', ro: 'Aadmi' },
  bicycle: { en: 'Bicycle', ur: 'سائیکل', ro: 'Cycle' },
  car: { en: 'Car', ur: 'گاڑی', ro: 'Gaari' },
  motorcycle: { en: 'Motorcycle', ur: 'موٹر سائیکل', ro: 'Motorcycle' },
  airplane: { en: 'Airplane', ur: 'ہوائی جہاز', ro: 'Hawai jahaz' },
  bus: { en: 'Bus', ur: 'بس', ro: 'Bus' },
  train: { en: 'Train', ur: 'ٹرین', ro: 'Train' },
  truck: { en: 'Truck', ur: 'ٹرک', ro: 'Truck' },
  boat: { en: 'Boat', ur: 'کشتی', ro: 'Kashti' },
  'traffic light': { en: 'Traffic light', ur: 'ٹریفک سگنل', ro: 'Traffic signal' },
  'fire hydrant': { en: 'Fire hydrant', ur: 'فائر ہائیڈرنٹ', ro: 'Fire hydrant' },
  'stop sign': { en: 'Stop sign', ur: 'اسٹاپ کا نشان', ro: 'Stop ka nishaan' },
  'parking meter': { en: 'Parking meter', ur: 'پارکنگ میٹر', ro: 'Parking meter' },
  bench: { en: 'Bench', ur: 'بینچ', ro: 'Bench' },
  bird: { en: 'Bird', ur: 'پرندہ', ro: 'Parinda' },
  cat: { en: 'Cat', ur: 'بلی', ro: 'Billi' },
  dog: { en: 'Dog', ur: 'کتا', ro: 'Kutta' },
  horse: { en: 'Horse', ur: 'گھوڑا', ro: 'Ghora' },
  sheep: { en: 'Sheep', ur: 'بھیڑ', ro: 'Bhair' },
  cow: { en: 'Cow', ur: 'گائے', ro: 'Gaaye' },
  elephant: { en: 'Elephant', ur: 'ہاتھی', ro: 'Haathi' },
  bear: { en: 'Bear', ur: 'ریچھ', ro: 'Reechh' },
  zebra: { en: 'Zebra', ur: 'زیبرا', ro: 'Zebra' },
  giraffe: { en: 'Giraffe', ur: 'زرافہ', ro: 'Zarafa' },
  backpack: { en: 'Backpack', ur: 'بستہ', ro: 'Basta' },
  umbrella: { en: 'Umbrella', ur: 'چھتری', ro: 'Chhatri' },
  handbag: { en: 'Bag', ur: 'بیگ', ro: 'Bag' },
  tie: { en: 'Tie', ur: 'ٹائی', ro: 'Tie' },
  suitcase: { en: 'Suitcase', ur: 'سوٹ کیس', ro: 'Suitcase' },
  frisbee: { en: 'Frisbee', ur: 'فرزبی', ro: 'Frisbee' },
  skis: { en: 'Skis', ur: 'اسکی', ro: 'Ski' },
  snowboard: { en: 'Snowboard', ur: 'اسنو بورڈ', ro: 'Snowboard' },
  'sports ball': { en: 'Ball', ur: 'گیند', ro: 'Gaind' },
  kite: { en: 'Kite', ur: 'پتنگ', ro: 'Patang' },
  // COCO has no cricket bat; a cricket bat is usually detected as a baseball bat.
  'baseball bat': { en: 'Bat', ur: 'بلا', ro: 'Balla' },
  'baseball glove': { en: 'Glove', ur: 'دستانہ', ro: 'Dastana' },
  skateboard: { en: 'Skateboard', ur: 'اسکیٹ بورڈ', ro: 'Skateboard' },
  surfboard: { en: 'Surfboard', ur: 'سرف بورڈ', ro: 'Surfboard' },
  'tennis racket': { en: 'Racket', ur: 'ریکٹ', ro: 'Racket' },
  bottle: { en: 'Bottle', ur: 'بوتل', ro: 'Botal' },
  'wine glass': { en: 'Glass', ur: 'گلاس', ro: 'Glass' },
  cup: { en: 'Cup', ur: 'کپ', ro: 'Cup' },
  fork: { en: 'Fork', ur: 'کانٹا', ro: 'Kaanta' },
  knife: { en: 'Knife', ur: 'چھری', ro: 'Chhuri' },
  spoon: { en: 'Spoon', ur: 'چمچ', ro: 'Chammach' },
  bowl: { en: 'Bowl', ur: 'پیالہ', ro: 'Pyaala' },
  banana: { en: 'Banana', ur: 'کیلا', ro: 'Kela' },
  apple: { en: 'Apple', ur: 'سیب', ro: 'Saib' },
  sandwich: { en: 'Sandwich', ur: 'سینڈوچ', ro: 'Sandwich' },
  orange: { en: 'Orange', ur: 'مالٹا', ro: 'Malta' },
  broccoli: { en: 'Broccoli', ur: 'بروکلی', ro: 'Broccoli' },
  carrot: { en: 'Carrot', ur: 'گاجر', ro: 'Gaajar' },
  'hot dog': { en: 'Hot dog', ur: 'ہاٹ ڈاگ', ro: 'Hot dog' },
  pizza: { en: 'Pizza', ur: 'پیزا', ro: 'Pizza' },
  donut: { en: 'Donut', ur: 'ڈونٹ', ro: 'Donut' },
  cake: { en: 'Cake', ur: 'کیک', ro: 'Cake' },
  chair: { en: 'Chair', ur: 'کرسی', ro: 'Kursi' },
  couch: { en: 'Sofa', ur: 'صوفہ', ro: 'Sofa' },
  'potted plant': { en: 'Plant pot', ur: 'گملا', ro: 'Gamla' },
  bed: { en: 'Bed', ur: 'بیڈ', ro: 'Bed' },
  'dining table': { en: 'Table', ur: 'میز', ro: 'Mez' },
  toilet: { en: 'Toilet', ur: 'ٹوائلٹ', ro: 'Toilet' },
  tv: { en: 'TV', ur: 'ٹی وی', ro: 'TV' },
  laptop: { en: 'Laptop', ur: 'لیپ ٹاپ', ro: 'Laptop' },
  mouse: { en: 'Mouse', ur: 'ماؤس', ro: 'Mouse' },
  remote: { en: 'Remote', ur: 'ریموٹ', ro: 'Remote' },
  keyboard: { en: 'Keyboard', ur: 'کی بورڈ', ro: 'Keyboard' },
  'cell phone': { en: 'Mobile', ur: 'موبائل', ro: 'Mobile' },
  microwave: { en: 'Microwave', ur: 'مائیکرو ویو', ro: 'Microwave' },
  oven: { en: 'Oven', ur: 'اوون', ro: 'Oven' },
  toaster: { en: 'Toaster', ur: 'ٹوسٹر', ro: 'Toaster' },
  sink: { en: 'Sink', ur: 'واش بیسن', ro: 'Wash basin' },
  refrigerator: { en: 'Fridge', ur: 'فریج', ro: 'Fridge' },
  book: { en: 'Book', ur: 'کتاب', ro: 'Kitaab' },
  clock: { en: 'Clock', ur: 'گھڑی', ro: 'Ghari' },
  vase: { en: 'Vase', ur: 'گلدان', ro: 'Guldaan' },
  scissors: { en: 'Scissors', ur: 'قینچی', ro: 'Qainchi' },
  'teddy bear': { en: 'Teddy bear', ur: 'ٹیڈی بیئر', ro: 'Teddy bear' },
  'hair drier': { en: 'Hair dryer', ur: 'ہیئر ڈرائر', ro: 'Hair dryer' },
  toothbrush: { en: 'Toothbrush', ur: 'ٹوتھ برش', ro: 'Toothbrush' },
};

/** "Chair, 11 o'clock, 3 steps" in every form. A close person or vehicle also says "close". */
export function alertLine(label: string, direction: Direction, steps: number, hazard = false): Line {
  const name = OBJECTS[label] ?? { en: label, ur: label, ro: label };
  const parts = [name, DIRECTIONS[direction], ...(hazard ? [DISTANCES.close] : []), stepsLine(steps)];
  return {
    en: parts.map((p) => p.en).join(', '),
    ur: parts.map((p) => p.ur).join('، '),
    ro: parts.map((p) => p.ro).join(', '),
  };
}
