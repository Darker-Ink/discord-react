import { SecondsIn } from '@discord/core';
import { intl, t } from '@discord/i18n';

export interface InviteSettings {
  /** In seconds. 0 never expires. */
  maxAge: number;

  /** 0 has no limit. */
  maxUses: number;

  /** Members without a role are kicked when they disconnect. */
  isTemporary: boolean;

  /** New members don't have to apply first. */
  skipsApplication: boolean;

  roleIds: string[];
}

export const NEVER_EXPIRES = 0;
export const DEFAULT_MAX_AGE = 7 * SecondsIn.Day;

/** "7 days" */
export const describeAge = (maxAge: number) => {
  if (maxAge === NEVER_EXPIRES) {
    return intl.string(t.MAX_AGE_NEVER);
  }

  if (maxAge < SecondsIn.Hour) {
    return intl.formatToPlainString(t.DURATION_MINUTES, { minutes: maxAge / SecondsIn.Minute });
  }

  return maxAge < SecondsIn.Day
    ? intl.formatToPlainString(t.DURATION_HOURS, { hours: maxAge / SecondsIn.Hour })
    : intl.formatToPlainString(t.DURATION_DAYS, { days: maxAge / SecondsIn.Day });
};

const createOption = (value: number, label: string) => ({ id: String(value), value, label });

const MAX_AGES = [
  30 * SecondsIn.Minute,
  SecondsIn.Hour,
  6 * SecondsIn.Hour,
  12 * SecondsIn.Hour,
  SecondsIn.Day,
  7 * SecondsIn.Day,
  NEVER_EXPIRES,
];

const MAX_USES = [0, 1, 5, 10, 25, 50, 100];

export const getMaxAgeOptions = () => MAX_AGES.map((age) => createOption(age, describeAge(age)));

export const getMaxUsesOptions = () => {
  return MAX_USES.map((uses) => createOption(uses, intl.formatToPlainString(t.MAX_USES, { maxUses: uses })));
};

/** How long a link works, as a sentence. */
export const describeExpiry = ({ maxAge, maxUses: numUses }: Pick<InviteSettings, 'maxAge' | 'maxUses'>) => {
  if (maxAge === NEVER_EXPIRES) {
    return numUses === 0
      ? intl.string(t.INVITE_EXPIRES_NEVER)
      : intl.formatToPlainString(t.INVITE_EXPIRES_USES, { numUses });
  }

  // Half an hour is the only age under an hour.
  if (maxAge < SecondsIn.Hour) {
    return numUses === 0
      ? intl.string(t.INVITE_EXPIRES_MINUTES)
      : intl.formatToPlainString(t.INVITE_EXPIRES_MINUTES_OR_USES, { numUses });
  }

  if (maxAge < SecondsIn.Day) {
    const numHours = maxAge / SecondsIn.Hour;

    return numUses === 0
      ? intl.formatToPlainString(t.INVITE_EXPIRES_HOURS, { numHours })
      : intl.formatToPlainString(t.INVITE_EXPIRES_HOURS_OR_USES, { numHours, numUses });
  }

  const numDays = maxAge / SecondsIn.Day;

  return numUses === 0
    ? intl.formatToPlainString(t.INVITE_EXPIRES_DAYS_PLURAL, { numDays })
    : intl.formatToPlainString(t.INVITE_EXPIRES_DAYS_OR_USES, { numDays, numUses });
};
