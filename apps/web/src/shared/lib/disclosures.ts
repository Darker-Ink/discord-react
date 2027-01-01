import { t } from '@discord/i18n';
import { EmbedIcon, GlobeEarthIcon, tokens } from 'discord-mana';

/** What apps have to tell people about themselves, by the number that Discord gives it. */
export const DISCLOSURES = new Map([
  [1, { icon: GlobeEarthIcon, color: 'currentColor', message: t.OAUTH2_IP_LOCATION_DISCLOSURE }],
  [2, { icon: EmbedIcon, color: tokens.colors.INTERACTIVE_ICON_DEFAULT, message: t.OAUTH2_ADVERTISEMENTS_DISCLOSURE }],
]);
