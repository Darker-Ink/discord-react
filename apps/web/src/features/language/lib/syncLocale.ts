import { getUserSetting, HourCycle } from '@discord-react/core';
import { getDeviceLocale, setHourCycle, setLocale } from '@discord-react/intl';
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

const HOUR_CYCLES = { [HourCycle.AUTO]: undefined, [HourCycle.H12]: 'h12', [HourCycle.H23]: 'h23' } as const;

/** Follows the language of the account and how it shows times, also when it's changed on another device. Resolves with the first one loaded. */
export const startLocaleSync = () => {
  client.stores.userSettings.subscribe(({ settings }, { settings: previous }) => {
    const locale = getUserSetting(settings, 'locale');

    if (locale !== getUserSetting(previous, 'locale')) {
      followAccount(locale);
    }

    const hourCycle = getUserSetting(settings, 'timestampHourCycle');

    if (hourCycle !== getUserSetting(previous, 'timestampHourCycle')) {
      setHourCycle(HOUR_CYCLES[hourCycle]);
    }
  });

  client.subscribe('LOGOUT', () => appearance.reset('lastLocale'));

  return setLocale(appearance.get('lastLocale') || getDeviceLocale());
};
