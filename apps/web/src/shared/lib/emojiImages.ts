/** The files in `public/emoji` are named after an emoji's code points, like `1f9d1-1f3fb-200d-1f91d-200d-1f9d1-1f3ff`. */
const getFileName = (surrogates: string) =>
  [...surrogates].map((character) => character.codePointAt(0)!.toString(16)).join('-');

/** Twemoji's image of an emoji that's on no sheet, in any set: people with two different skin tones. */
export const getMissingEmojiImage = (surrogates: string) => {
  return `${import.meta.env.BASE_URL}emoji/${getFileName(surrogates)}.svg`;
};
