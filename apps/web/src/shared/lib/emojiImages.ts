const VARIATION_SELECTOR = '\uFE0F';
const JOINER = '\u200D';

/** ™, © and ®. Discord shows them as text. */
const TEXT = /^[\u2122\u00A9\u00AE]/;

/** A shortcode, like `thumbsup`. */
const SHORTCODE = /^:?[\w+-]{2,}:?$/;

/** The files in `public/emoji` are named after an emoji's code points, like `1f469-200d-1f680`. */
const getFileName = (surrogates: string) => {
  const text = surrogates.includes(JOINER) ? surrogates : surrogates.replace(VARIATION_SELECTOR, '');

  return [...text].map((character) => character.codePointAt(0)!.toString(16)).join('-');
};

/** Discord's own image of a unicode emoji. */
export const getEmojiImage = (surrogates: string) => {
  return TEXT.test(surrogates) || SHORTCODE.test(surrogates)
    ? null
    : `${import.meta.env.BASE_URL}emoji/${getFileName(surrogates)}.svg`;
};
