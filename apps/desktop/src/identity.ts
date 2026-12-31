/** The app's name on the web. The app's pages load from this origin, but it's never contacted. */
export const APP_HOST = 'client.discord-mana.dev';

/** The same name the way operating systems want it: `dev.discord-mana.client`. */
export const APP_ID = APP_HOST.split('.').reverse().join('.');
