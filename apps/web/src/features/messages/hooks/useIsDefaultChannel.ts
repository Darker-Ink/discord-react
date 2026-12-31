import { isVocal, type Channel } from '@discord-react/core';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';

/** Whether it's the first channel of its server, which is where the server is said to start. */
export const useIsDefaultChannel = ({ id, guild_id: guildId }: Channel) => {
  const channels = useChannelGroups(guildId ?? null)
    .flatMap((group) => group.channels)
    .filter((channel) => !isVocal(channel));

  const [first] = channels.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  return first?.id === id;
};
