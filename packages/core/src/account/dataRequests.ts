import { DAY, UserFlags } from '@core/constants';
import type { DataRequest, User } from '@core/types';

const DATA_REQUEST_INTERVAL = 30 * DAY;

/** Why the user can't ask for a copy of their data. `until` is when they can again. */
export type DataRequestBlock = { reason: 'unverified' | 'staff' } | { reason: 'too-early'; until: Date };

/** Null when they can. `last` is from `stores.account`. */
export const getDataRequestBlock = (
  user: User | null,
  last: DataRequest | null | undefined,
  now = Date.now(),
): DataRequestBlock | null => {
  if (!user?.verified) {
    return { reason: 'unverified' };
  }

  if ((user.flags ?? 0) & UserFlags.Staff) {
    return { reason: 'staff' };
  }

  const end = last ? Date.parse(last.created_at) + DATA_REQUEST_INTERVAL : 0;

  return end > now ? { reason: 'too-early', until: new Date(end) } : null;
};
