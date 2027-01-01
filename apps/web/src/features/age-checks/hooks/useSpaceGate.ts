import { getSpaceGate, isNsfwChannel, type Channel, type SpaceGate } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { useHasAgreedToNsfw } from '@/shared/lib/nsfwAgreements';

/** What's in front of a channel, or null when it can be opened. */
export const useSpaceGate = (channel: Channel): SpaceGate => {
  const isNsfw = isNsfwChannel(channel, useChannel(channel.parent_id), useGuild(channel.guild_id));
  const hasAgreed = useHasAgreedToNsfw(channel.guild_id);
  const user = useClientStore('currentUser', (state) => state.user);
  const account = useClientStore('account', (state) => state);

  return isNsfw ? getSpaceGate(account, user, hasAgreed) : null;
};
