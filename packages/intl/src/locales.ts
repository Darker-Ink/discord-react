export const DEFAULT_LOCALE = 'en-US';

/** Every language Discord has, by the name it has in itself. */
export const LOCALES: Record<string, string> = {
  bg: 'български',
  cs: 'Čeština',
  da: 'Dansk',
  de: 'Deutsch',
  el: 'Ελληνικά',
  'en-GB': 'English, UK',
  'en-US': 'English, US',
  'es-419': 'Español, LATAM',
  'es-ES': 'Español',
  fi: 'Suomi',
  fr: 'Français',
  hi: 'हिंदी',
  hr: 'Hrvatski',
  hu: 'Magyar',
  it: 'Italiano',
  ja: '日本語',
  ko: '한국어',
  lt: 'Lietuviškai',
  nl: 'Nederlands',
  no: 'Norsk',
  pl: 'Polski',
  'pt-BR': 'Português do Brasil',
  ro: 'Română',
  ru: 'Русский',
  'sv-SE': 'Svenska',
  th: 'ไทย',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  'zh-CN': '中文',
  'zh-TW': '繁體中文',
};

/** Languages that go by another name here. */
const ALIASES: Record<string, string> = { es: 'es-ES', nb: 'no', nn: 'no' };

/** The closest language Discord has, like `de` for `de-AT`. */
export const resolveLocale = (tag: string) => {
  const codes = Object.keys(LOCALES);
  const [language = '', script] = tag.split('-');

  if (codes.includes(tag)) {
    return tag;
  }

  if (codes.includes(language)) {
    return language;
  }

  if (language === 'zh' && script === 'Hant') {
    return 'zh-TW';
  }

  return ALIASES[language] ?? codes.find((code) => code.startsWith(`${language}-`)) ?? DEFAULT_LOCALE;
};

/** The language of the browser or the computer. */
export const getDeviceLocale = () => resolveLocale(navigator.languages[0] ?? navigator.language);
