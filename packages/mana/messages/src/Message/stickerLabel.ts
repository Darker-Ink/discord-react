import type { MessageI18n } from './messageI18n';
import type { APIStickerItem } from './types';

/** What a screen reader says for a sticker. Stickers' own names and descriptions aren't translated. */
export const getStickerLabel = ({ name, description }: APIStickerItem, i18n: MessageI18n) =>
  i18n.STICKER_LABEL(description ? `${name}, ${description}` : name);
