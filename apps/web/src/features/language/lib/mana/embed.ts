import { intl, t } from '@discord-react/intl';
import { DEFAULT_EMBED_I18N, type EmbedI18n } from 'discord-mana';

export const createEmbedText = (): EmbedI18n => ({
  GIF: intl.string(t.GIF),
  OPEN_LINK: intl.string(t.OPEN_LINK),
  REMOVE_ALL_EMBEDS: intl.string(t.SUPPRESS_ALL_EMBEDS),
  CALENDAR_TODAY_AT: DEFAULT_EMBED_I18N.CALENDAR_TODAY_AT,
  CALENDAR_YESTERDAY_AT: DEFAULT_EMBED_I18N.CALENDAR_YESTERDAY_AT,
  CALENDAR_TOMORROW_AT: DEFAULT_EMBED_I18N.CALENDAR_TOMORROW_AT,
});
