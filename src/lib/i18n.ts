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
    en: 'Eyeside tells you what is around you. Hold your phone with the back camera facing ahead. Eyeside will say what is in front of you, which side it is on, and how close it is. Press Describe to hear about the whole scene. Press Read to hear writing, bank notes and medicine boxes.',
    ur: 'آئی سائیڈ آپ کو بتاتا ہے کہ آپ کے آس پاس کیا ہے۔ فون کو اس طرح پکڑیں کہ پچھلا کیمرہ سامنے کی طرف ہو۔ آئی سائیڈ بتائے گا کہ سامنے کیا ہے، کس طرف ہے، اور کتنا قریب ہے۔ پورا منظر سننے کے لیے "بتاؤ" دبائیں۔ لکھائی، نوٹ اور دوائی کے ڈبے سننے کے لیے "پڑھو" دبائیں۔',
    ro: 'Eyeside aap ko batata hai ke aap ke aas paas kya hai. Phone ko is tarah pakrein ke pichhla camera saamne ki taraf ho. Eyeside batayega ke saamne kya hai, kis taraf hai, aur kitna qareeb hai. Poora manzar sunne ke liye Batao dabayein. Likhai, note aur dawai ke dabbe sunne ke liye Parho dabayein.',
  },
  introSafety: {
    en: 'Eyeside is a helper. Keep using your cane or a guide.',
    ur: 'آئی سائیڈ صرف ایک مددگار ہے۔ اپنی چھڑی یا کسی ساتھی کا سہارا لیتے رہیں۔',
    ro: 'Eyeside sirf ek madadgaar hai. Apni chhari ya kisi saathi ka sahara lete rahein.',
  },
  introPrivacy: {
    en: 'Video stays on your phone. A single photo is sent to the AI only when you press Describe or Read. Nothing is saved.',
    ur: 'ویڈیو آپ کے فون پر ہی رہتی ہے۔ صرف "بتاؤ" یا "پڑھو" دبانے پر ایک تصویر اے آئی کو بھیجی جاتی ہے۔ کچھ بھی محفوظ نہیں کیا جاتا۔',
    ro: 'Video aap ke phone par hi rehti hai. Sirf Batao ya Parho dabane par ek tasveer AI ko bheji jaati hai. Kuch bhi mehfooz nahin kiya jaata.',
  },
  introHint: {
    en: 'Press the big button at the bottom to continue. The Repeat button is just above it.',
    ur: 'آگے بڑھنے کے لیے نیچے والا بڑا بٹن دبائیں۔ اس کے اوپر "دوبارہ سنیں" کا بٹن ہے۔',
    ro: 'Aage barhne ke liye neeche wala bara button dabayein. Us ke ooper Dobara sunein ka button hai.',
  },
  next: { en: 'Next', ur: 'آگے', ro: 'Aage' },
  repeat: { en: 'Repeat', ur: 'دوبارہ سنیں', ro: 'Dobara sunein' },
  noUrduVoice: {
    en: 'This phone has no Urdu voice, so Urdu will be spoken with an English voice. To fix this, install the Urdu voice in your phone’s text-to-speech settings.',
    ur: 'اس فون میں اردو آواز نہیں ملی، اس لیے اردو انگریزی آواز میں بولی جائے گی۔ بہتر آواز کے لیے فون کی ٹیکسٹ ٹو اسپیچ سیٹنگز میں اردو آواز انسٹال کریں۔',
    ro: 'Is phone mein Urdu awaaz nahin mili, is liye Urdu angrezi awaaz mein boli jaayegi. Behtar awaaz ke liye phone ki text to speech settings mein Urdu awaaz install karein.',
  },
  ready: { en: 'Ready', ur: 'تیار', ro: 'Tayyar' },
  replayIntro: {
    en: 'Replay introduction',
    ur: 'تعارف دوبارہ سنیں',
    ro: 'Taaruf dobara sunein',
  },
} satisfies Record<string, Line>;
