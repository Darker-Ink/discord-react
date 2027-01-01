import { intl, t } from '@discord/i18n';
import type { EmbedI18n } from 'discord-mana';

export const createEmbedText = (): EmbedI18n => ({
  GIF: intl.string(t.GIF),
  OPEN_LINK: intl.string(t.OPEN_LINK),
  REMOVE_ALL_EMBEDS: intl.string(t.SUPPRESS_ALL_EMBEDS),
});
