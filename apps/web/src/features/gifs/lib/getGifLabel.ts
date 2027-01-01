import { intl, t } from '@discord/i18n';

const MIN_LENGTH = 4;
const HEX_ID = /^[\da-f]{8,}$/i;
const SIZE_NAME = /^(giphy|tenor|\d+[wh]?|xs|sm|md|lg|xl)$/i;

/** One long word with digits. */
const RANDOM_ID = /^(?=.*\d)[^-_ ]{13,}$/;

/** The file's name, when it's more than an id. */
export const getGifLabel = (src: string, index: number) => {
  const name = src.split('/').at(-1)?.split('.').at(0) ?? '';

  return name.length < MIN_LENGTH || HEX_ID.test(name) || SIZE_NAME.test(name) || RANDOM_ID.test(name)
    ? intl.formatToPlainString(t.GIF_FALLBACK_A11Y_LABEL, { index: index + 1 })
    : name;
};
