/** The origin of the app's pages. Nothing is requested from the real domain. */
export const APP_HOST = 'client.discord-mana.dev';

/** `dev.discord-mana.client` */
export const APP_ID = APP_HOST.split('.').reverse().join('.');

/** What the installer for Windows writes into the app's shortcuts. Notifications need the same one. */
export const WINDOWS_ID = 'com.squirrel.Inkcord.Inkcord';
