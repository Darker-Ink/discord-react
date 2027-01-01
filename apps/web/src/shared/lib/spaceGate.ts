import { getSpaceGate, isNsfwChannel, type Channel, type SpaceGate } from '@discord/core';
import { client } from './client';
import { hasAgreedToNsfw } from './nsfwAgreements';

const { account, channels, currentUser, guilds } = client.stores;

/** What's in front of a channel, or null when it can be opened. `useSpaceGate` follows the changes. */
export const findSpaceGate = (channel: Channel): SpaceGate => {
  const { guild_id: guildId = '', parent_id: parentId } = channel;

  const isNsfw = isNsfwChannel(
    channel,
    channels.getState().channels[parentId ?? ''],
    guilds.getState().guilds[guildId],
  );

  return isNsfw ? getSpaceGate(account.getState(), currentUser.getState().user, hasAgreedToNsfw(guildId)) : null;
};
