import { createClient } from '@discord/core';
import { loadEncryption } from '@discord/dave';
import { intl } from '@discord/i18n';
import { requestCaptcha } from './captcha';
import { getClientProperties } from './clientProperties';
import { currentEndpoints } from './server/currentServer';
import { serverStorage } from './server/serverStorage';

export const client = createClient({
  getProperties: getClientProperties,
  getLocale: () => intl.currentLocale,
  onCaptcha: requestCaptcha,

  // Loaded late, because modals need the client themselves.
  onMfa: async (prompt) => {
    const { requestMfa } = await import('@/features/account/lib/requestMfa');

    return requestMfa(prompt);
  },

  loadEncryption,
  nativeVoice: window.desktop?.native?.voice ?? undefined,
  openSpotify: () => window.desktop?.spotify.open(),
  getEarlyConnection: () => window.start?.connection,
  endpoints: currentEndpoints,
  storage: serverStorage,
});

if (window.desktop) {
  // Only browsers ask before they let the app use the microphone.
  client.dispatch('VOICE_CAPTURE_CHANGE', { kind: 'microphone', error: null });

  void window.desktop.spotify.isInstalled().then((isInstalled) => {
    client.dispatch('SPOTIFY_APP_CHANGE', { isInstalled });
  });
}
