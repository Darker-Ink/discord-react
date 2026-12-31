import { pluralize } from '@/shared/lib/pluralize';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Invites of servers with join applications can let people skip them. */
export const APPLICATION_BYPASS = 1 << 3;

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
export const DEFAULT_MAX_AGE = 7 * DAY;

/** "7 days" */
const describeAge = (maxAge: number) => {
  if (maxAge < HOUR) {
    return pluralize(maxAge / MINUTE, 'minute');
  }

  return maxAge < DAY ? pluralize(maxAge / HOUR, 'hour') : pluralize(maxAge / DAY, 'day');
};

const createOption = (value: number, label: string) => ({ id: String(value), value, label });

export const MAX_AGE_OPTIONS = [
  ...[30 * MINUTE, HOUR, 6 * HOUR, 12 * HOUR, DAY, 7 * DAY].map((age) => createOption(age, describeAge(age))),
  createOption(NEVER_EXPIRES, 'Never'),
];

export const MAX_USES_OPTIONS = [
  createOption(0, 'No limit'),
  ...[1, 5, 10, 25, 50, 100].map((uses) => createOption(uses, pluralize(uses, 'use'))),
];

/** How long a link works, as a sentence. */
export const describeExpiry = ({ maxAge, maxUses }: Pick<InviteSettings, 'maxAge' | 'maxUses'>) => {
  const uses = pluralize(maxUses, 'use');

  if (maxAge === NEVER_EXPIRES) {
    return maxUses === 0 ? 'Your invite link will never expire.' : `Your invite link expires after ${uses}.`;
  }

  return `Your invite link expires in ${describeAge(maxAge)}${maxUses === 0 ? '' : `, or after ${uses}`}.`;
};
