import { DAY } from '@core/constants';
import { getSnowflakeAt } from '@core/lib';
import type { MemberDateRange, MemberFilters, MemberSearch } from '@core/types';

/** Discord's own page shows people for this long after they sent unusual messages. */
const UNUSUAL_MESSAGES_AGE = 2 * DAY;

/** One character would find nearly everyone. */
const MIN_QUERY_LENGTH = 2;

const ID_PATTERN = /^\d{17,20}$/;

/** The last loaded member, to go on after. */
export interface MemberCursor {
  user_id: string;
  guild_joined_at: number;
}

const toRange = (after: string | number | null, before: string | number | null) => {
  return after === null && before === null
    ? undefined
    : { range: { ...(after !== null && { gte: after }), ...(before !== null && { lte: before }) } };
};

/** Ids have the time in them. */
const toIdRange = ({ after, before }: MemberDateRange) => {
  return toRange(after === null ? null : getSnowflakeAt(after), before === null ? null : getSnowflakeAt(before));
};

const anyOf = (values: (string | number)[]) => (values.length > 0 ? { or_query: values } : undefined);

const splitQuery = (query: string) => {
  const parts = query
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    ids: parts.filter((part) => ID_PATTERN.test(part)),
    names: parts.filter((part) => !ID_PATTERN.test(part)),
  };
};

const createConditions = (filters: MemberFilters) => {
  const { query, roleIds, joined, joinSource } = filters;
  const { ids, names } = splitQuery(query.trim().length >= MIN_QUERY_LENGTH ? query : '');

  const registered = toIdRange(filters.registered);

  return {
    usernames: anyOf(names),
    user_id: ids.length > 0 || registered ? { ...anyOf(ids), ...registered } : undefined,
    role_ids: roleIds.length > 0 ? { and_query: roleIds } : undefined,
    guild_joined_at: toRange(joined.after, joined.before),
    join_source_type: anyOf(joinSource === null ? [] : [joinSource]),
    source_invite_code: anyOf(filters.inviteCode === null ? [] : [filters.inviteCode]),
  };
};

const createSafetyConditions = (filters: MemberFilters) => {
  const { hasUnusualMessages, isTimedOut, isSuspectedSpammer, isQuarantined } = filters;
  const now = Date.now();

  return hasUnusualMessages || isTimedOut || isSuspectedSpammer || isQuarantined
    ? {
        safety_signals: {
          ...(hasUnusualMessages && { unusual_dm_activity_until: toRange(now - UNUSUAL_MESSAGES_AGE, null) }),
          ...(isTimedOut && { communication_disabled_until: toRange(now, null) }),
          ...(isSuspectedSpammer && { unusual_account_activity: true }),
          ...(isQuarantined && { automod_quarantined_username: true }),
        },
      }
    : {};
};

/** Parts that are undefined aren't sent. */
export const createSearchBody = ({ filters, sort }: MemberSearch, limit: number, after: MemberCursor | null) => ({
  and_query: createConditions(filters),
  or_query: createSafetyConditions(filters),
  ...(sort !== null && { sort }),
  limit,
  ...(after && { after }),
});
