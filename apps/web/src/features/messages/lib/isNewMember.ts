import { MemberFlags, DAY, getSnowflakeTime, type Member } from '@discord/core';

const WEEK = 7 * DAY;

/** Whether someone joined this week. Everyone is new in a new server, so nobody is. */
export const isNewMember = (guildId: string, { joined_at: joinedAt, flags = 0 }: Member) => {
  const now = Date.now();
  const isNewServer = now - getSnowflakeTime(guildId) < WEEK;
  const didRejoin = (flags & MemberFlags.DidRejoin) !== 0;

  return Boolean(joinedAt) && !isNewServer && !didRejoin && now - Date.parse(joinedAt!) <= WEEK;
};
