import { DEFAULT_LOCALE } from '@discord-react/intl';

type EmojiKeywords = Record<string, string[]>;

const files = import.meta.glob<EmojiKeywords>('../emojiKeywords/*.json', { import: 'default' });

/** The words that emojis can be found by in a language, or in English when it has none of its own. */
export const loadEmojiKeywords = (locale: string) => {
  const load = files[`../emojiKeywords/${locale}.json`] ?? files[`../emojiKeywords/${DEFAULT_LOCALE}.json`];

  return load();
};
