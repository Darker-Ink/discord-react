import {
  ChannelType,
  isPrivateChannel,
  isTextBased,
  isForum,
  isThread,
  isVocal,
  Permissions,
  type Channel,
  type SearchPlace,
} from '@discord/core';
import { getChannelName } from '@/shared/lib/channelNames';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';

const comparePositions = (a: Channel, b: Channel) => {
  return (a.position ?? 0) - (b.position ?? 0) || Number(BigInt(a.id) - BigInt(b.id));
};

/** Text channels first, then threads, then the ones for voice. */
const getGuildChannels = (guildId: string) => {
  const channels = Object.values(client.stores.channels.getState().byGuild[guildId] ?? {});

  const text = channels.filter((channel) => {
    return (
      (isTextBased(channel) || isForum(channel)) &&
      !isThread(channel) &&
      !isVocal(channel) &&
      client.permissions.canView(channel)
    );
  });

  const vocal = channels.filter((channel) => {
    return isVocal(channel) && client.permissions.canInChannel(channel.id, Permissions.Connect);
  });

  return [...text.sort(comparePositions), ...channels.filter(isThread), ...vocal.sort(comparePositions)];
};

const getDirectMessages = () => {
  return Object.values(client.stores.channels.getState().channels).filter((channel) => isPrivateChannel(channel));
};

/** Every channel that `in:` can find. */
export const getSearchableChannels = (place: SearchPlace): Channel[] => {
  if (place.type === 'guild') {
    return getGuildChannels(place.id);
  }

  return place.type === 'directMessages' ? getDirectMessages() : [];
};

const countEarlierTwins = (channel: Channel) => {
  if (!channel.guild_id || isThread(channel) || isVocal(channel)) {
    return 0;
  }

  const twins = getGuildChannels(channel.guild_id).filter((other) => {
    return other.name === channel.name && !isThread(other) && !isVocal(other);
  });

  return twins.findIndex(({ id }) => id === channel.id);
};

/** What a search calls a channel. Another one with the same name gets a number, and DMs have the username. */
export const getSearchName = (channel: Channel) => {
  const recipient = client.stores.users.getState().users[channel.recipient_ids?.[0] ?? ''];

  if (channel.type === ChannelType.DM && recipient) {
    return getUserTag(recipient);
  }

  const twins = countEarlierTwins(channel);

  return twins > 0 ? `${getChannelName(channel)}~${twins}` : getChannelName(channel);
};

/** Names with a space need quotes. */
export const quoteName = (name: string) => {
  return /["\\ ]/.test(name) ? `"${name.replaceAll(/["\\]/g, (character) => `\\${character}`)}"` : name;
};

/** What goes behind `in:` for the channel that's open. */
export const getChannelAnswer = (channel: Channel) => {
  const name = quoteName(getSearchName(channel));

  return isPrivateChannel(channel) || isThread(channel) ? name : `#${name}`;
};
