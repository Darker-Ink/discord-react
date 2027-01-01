import { session } from 'electron';
import { isAppUrl } from './appUrl';

/** `media` is the microphone and camera. What a shared screen shows is up to `screens`. */
const ALLOWED = new Set([
  'notifications',
  'clipboard-sanitized-write',
  'media',
  'display-capture',
  'speaker-selection',
]);

/** Videos in embeds and the app itself. */
const ALLOWED_EVERYWHERE = new Set(['fullscreen']);

const isAllowed = (permission: string, url: string) => {
  if (ALLOWED_EVERYWHERE.has(permission)) {
    return true;
  }

  return ALLOWED.has(permission) && URL.canParse(url) && isAppUrl(url);
};

/** Electron allows everything by default. */
export const limitPermissions = () => {
  session.defaultSession.setPermissionRequestHandler((_contents, permission, respond, { requestingUrl }) => {
    respond(isAllowed(permission, requestingUrl));
  });

  session.defaultSession.setPermissionCheckHandler((_contents, permission, origin) => isAllowed(permission, origin));
};
