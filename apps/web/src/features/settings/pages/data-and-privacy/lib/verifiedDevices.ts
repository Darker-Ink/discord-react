import { voiceEncryption } from '@discord/settings';
import { intl, t } from '@discord/i18n';

export interface VerifiedDevice {
  key: string;
  verifiedAt: number;
}

const SECOND = 1000;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;

const UNITS = [
  { length: 12 * MONTH, message: t.E2EE_USER_VERIFIED_YEARS_AGO },
  { length: MONTH, message: t.E2EE_USER_VERIFIED_MONTHS_AGO },
  { length: 7 * DAY, message: t.E2EE_USER_VERIFIED_WEEKS_AGO },
  { length: DAY, message: t.E2EE_USER_VERIFIED_DAYS_AGO },
  { length: HOUR, message: t.E2EE_USER_VERIFIED_HOURS_AGO },
  { length: MINUTE, message: t.E2EE_USER_VERIFIED_MINUTES_AGO },
];

export const formatVerifiedAt = (time: number) => {
  const seconds = Math.floor((Date.now() - time) / SECOND);
  const unit = UNITS.find(({ length }) => seconds > length);

  return unit
    ? intl.formatToPlainString(unit.message, { count: Math.round(seconds / unit.length) })
    : intl.formatToPlainString(t.E2EE_USER_VERIFIED_SECONDS_AGO, { count: seconds });
};

/** The last ones come first. */
export const toDevices = (keys: Record<string, number>): VerifiedDevice[] =>
  Object.entries(keys)
    .map(([key, verifiedAt]) => ({ key, verifiedAt }))
    .sort((a, b) => b.verifiedAt - a.verifiedAt);

export const forgetUser = (userId: string) => {
  const { [userId]: _forgotten, ...others } = voiceEncryption.get('verifiedDevices');

  voiceEncryption.set('verifiedDevices', others);
};

export const forgetDevice = (userId: string, key: string) => {
  const users = voiceEncryption.get('verifiedDevices');
  const { [key]: _forgotten, ...others } = users[userId] ?? {};

  if (Object.keys(others).length === 0) {
    forgetUser(userId);
  } else {
    voiceEncryption.set('verifiedDevices', { ...users, [userId]: others });
  }
};
