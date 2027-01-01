import { getEmojiKeywords } from './emojiKeywords';
import { forEachUnicodeEmoji, type UnicodeEmoji } from './unicodeEmoji';

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whether a name has the search in it, whatever its spaces and underscores. */
export const createEmojiMatcher = (query: string) => {
  const contains = new RegExp(escapeRegExp(query.replaceAll(/[ _]/g, '')), 'i');

  return (name: string) => contains.test(name.replaceAll('_', ''));
};

/** Every emoji with the search in one of its names or keywords. */
export const findUnicodeEmojis = (query: string) => {
  const matches = createEmojiMatcher(query);
  const found: UnicodeEmoji[] = [];

  forEachUnicodeEmoji((emoji) => {
    if (emoji.names.some(matches) || getEmojiKeywords(emoji.uniqueName).some(matches)) {
      found.push(emoji);
    }
  });

  return found;
};
