import { intl } from '@discord-react/intl';

/** An article of Discord's help center, in the language of the client. */
export const helpArticle = (id: string) =>
  `https://support.discord.com/hc/${intl.currentLocale.toLowerCase()}/articles/${id}`;
