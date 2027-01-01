import { getSnowflakeTime } from '@discord-react/core';
import { t } from '@discord-react/intl';

/** What Discord says when someone joins a server. */
export const JOIN_MESSAGES = [
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_001_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_002_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_003_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_004_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_005_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_006_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_007_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_008_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_009_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_010_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_011_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_012_HOOK,
  t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_013_HOOK,
] as const;

/** Everyone sees the same one, because it comes from the time of the message. */
export const getJoinMessage = (messageId: string) => {
  return JOIN_MESSAGES[getSnowflakeTime(messageId) % JOIN_MESSAGES.length]!;
};
