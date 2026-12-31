import { getMemberListId, isThread, Permissions, type Channel } from '@discord-react/core';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';

export interface ContentWarning {
  text: string;
  footer?: string;
}

const EVERYONE = /@(?:everyone|here)/;

/** Mentions don't work in these. */
const CODE = /```[\s\S]*?```|`[^`]+`/g;

const TOKEN = /mfa\.[a-z0-9_-]{20,}|[a-z0-9_-]{23,28}\.[a-z0-9_-]{6,7}\.[a-z0-9_-]{27}/i;

/** It doesn't ask when a mention reaches this many people or less. */
const SMALL_AUDIENCE = 30;

const OFFLINE_GROUP = 'offline';

/** How many people a mention reaches, going by the member list. */
const countAudience = (channel: Channel, mention: string) => {
  if (isThread(channel)) {
    return channel.member_count ?? 0;
  }

  const guild = client.stores.guilds.getState().guilds[channel.guild_id ?? ''];
  const lists = client.stores.memberLists.getState().lists[channel.guild_id ?? ''];
  const groups = guild ? (lists?.[getMemberListId(guild, channel)]?.groups ?? []) : [];

  return groups
    .filter(({ id }) => mention === '@everyone' || id !== OFFLINE_GROUP)
    .reduce((sum, { count }) => sum + count, 0);
};

/** 1234 → 1,000 */
const roundDown = (count: number) => {
  const magnitude = 10 ** Math.floor(Math.log10(count));

  return (Math.floor(count / magnitude) * magnitude).toLocaleString();
};

const getMentionWarning = (channel: Channel, content: string): ContentWarning | null => {
  const [mention] = EVERYONE.exec(content.replace(CODE, '')) ?? [];

  if (!mention || !channel.guild_id || !getPermissions(channel.id).can(Permissions.MentionEveryone)) {
    return null;
  }

  const audience = countAudience(channel, mention);

  if (audience <= SMALL_AUDIENCE) {
    return null;
  }

  return {
    text: `By using ${mention}, you are about to mention ${roundDown(audience)}+ people${isThread(channel) ? ' in this thread' : ''}. Are you sure?`,
    footer: 'Maybe try mentioning a role or individual users instead?',
  };
};

/** What the user should know before a message is sent, if there's something. */
export const getContentWarning = (channel: Channel, content: string): ContentWarning | null => {
  const warning = getMentionWarning(channel, content);

  if (warning || !TOKEN.test(content)) {
    return warning;
  }

  return {
    text: 'This message may contain a Discord authentication token, which can grant an attacker access to your account. Are you sure you want to send it?',
  };
};
