import { canViewChannel, isCategory, isThread, needsRead, type Channel } from '@discord-react/core';
import { useClientStore } from './useClientStore';
import { useCurrentUser } from './useEntities';

/** The channels and joined threads of servers that "Mark As Read" is for. */
export const useUnreadChannelIds = (...guildIds: string[]): string[] => {
  const userId = useCurrentUser()?.id ?? '';
  const guilds = useClientStore('guilds', (state) => state.guilds);
  const members = useClientStore('members', (state) => state.members);
  const readStates = useClientStore('readStates', (state) => state.readStates);

  return useClientStore('channels', ({ channels }) => {
    const isUnread = (channel: Channel) => {
      const guild = guilds[channel.guild_id ?? ''];
      const source = isThread(channel) ? channel.member && channels[channel.parent_id ?? ''] : channel;

      return (
        Boolean(guild && source) &&
        canViewChannel(guild, source!, members[guild.id]?.[userId], userId) &&
        needsRead(channel, readStates[channel.id], guild)
      );
    };

    return Object.values(channels)
      .filter((channel) => guildIds.includes(channel.guild_id ?? '') && !isCategory(channel))
      .filter(isUnread)
      .map(({ id }) => id);
  });
};
