import { t, type PlainMessage } from '@discord/i18n';

/** The names are the same in every language. */
export const BANNER_COLORS: { name: string; color: string; label: PlainMessage }[] = [
  { name: 'Soul', color: '#ff1c90', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_PINK },
  { name: 'Volcano', color: '#e81d1e', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_RED },
  { name: 'Marsh', color: '#e86e1d', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_ORANGE },
  { name: 'Thunder', color: '#e8c02f', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_YELLOW },
  { name: 'Rising', color: '#71368a', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_PURPLE },
  { name: 'Zephyr', color: '#029FFC', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_BLUE },
  { name: 'Cascade', color: '#4fe2ca', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_TEAL },
  { name: 'Earth', color: '#406601', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_GREEN },
  { name: 'Boulder', color: '#272727', label: t.GUILD_PROFILE_SETTINGS_BANNER_COLOR_BLACK },
];
