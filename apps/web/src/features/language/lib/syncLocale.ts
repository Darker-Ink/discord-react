import { getUserSetting } from '@discord-react/core';
import { getDeviceLocale, setLocale } from '@discord-react/intl';
import { appearance } from '@discord-react/settings';
import { client } from '@/shared/lib/client';

const followAccount = (locale: string) => {
  // Empty when the account never picked one, so it stays at the one from this device.
  if (locale) {
    // For the next start, before the account's settings are there.
    appearance.set('lastLocale', locale);
    setLocale(locale).catch((error) => console.error("Couldn't change the language", error));
  }
};

/** Follows the language of the account, also when it's changed on another device. Resolves with the first one loaded. */
export const startLocaleSync = () => {
  client.stores.userSettings.subscribe(({ settings }, { settings: previous }) => {
    const locale = getUserSetting(settings, 'locale');

    if (locale !== getUserSetting(previous, 'locale')) {
      followAccount(locale);
    }
  });

  client.subscribe('LOGOUT', () => appearance.reset('lastLocale'));

  return setLocale(appearance.get('lastLocale') || getDeviceLocale());
};
