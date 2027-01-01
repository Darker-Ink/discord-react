import { intl } from '@discord/i18n';

/** An article of Discord's help center, in the language of the client. */
export const helpArticle = (id: string) =>
  `https://support.discord.com/hc/${intl.currentLocale.toLowerCase()}/articles/${id}`;

/** Where the user can write to Discord's support. */
export const getSupportRequestURL = () =>
  `https://support.discord.com/hc/${intl.currentLocale.toLowerCase()}/requests/new`;

/** An article about apps. They have a help center of their own. */
export const appsHelpArticle = (id: string) =>
  `https://support-apps.discord.com/hc/${intl.currentLocale.toLowerCase()}/articles/${id}`;
