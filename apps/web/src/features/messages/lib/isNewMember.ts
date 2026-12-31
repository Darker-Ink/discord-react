import { getSnowflakeTime, type Member } from '@discord-react/core';

const WEEK = 7 * 24 * 60 * 60 * 1000;

const DID_REJOIN = 1 << 0;

/** Whether someone joined this week. Everyone is new in a new server, so nobody is. */
export const isNewMember = (guildId: string, { joined_at: joinedAt, flags = 0 }: Member) => {
  const now = Date.now();
  const isNewServer = now - getSnowflakeTime(guildId) < WEEK;
  const didRejoin = (flags & DID_REJOIN) !== 0;

  return Boolean(joinedAt) && !isNewServer && !didRejoin && now - Date.parse(joinedAt!) <= WEEK;
};
