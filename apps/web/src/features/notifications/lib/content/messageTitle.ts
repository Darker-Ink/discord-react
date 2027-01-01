import { ChannelType, MessageType, type Channel, type Message } from '@discord-react/core';
import { getChannelName, getFormattedChannelName } from '@/shared/lib/channelNames';
import { getChannel } from '@/shared/lib/guildData';
import { getName } from './getName';
import { wrapName } from './wrapName';

const TYPES_WITH_PLACE = new Set<ChannelType>([
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildVoice,
  ChannelType.AnnouncementThread,
  ChannelType.PublicThread,
  ChannelType.PrivateThread,
]);

/** Like `Amy (#general, Text Channels)`. */
const addPlace = (name: string, channel: Channel, parent?: Channel) => {
  const places = [getFormattedChannelName(channel), parent && getChannelName(parent)].filter(Boolean) as string[];

  return `${wrapName(name)} (${places.map(wrapName).join(', ')})`;
};

/** Who wrote a message, and where. */
export const getMessageTitle = ({ author, type }: Message, channel: Channel) => {
  const name = getName(author, channel);
  const parent = getChannel(channel.parent_id);

  if (TYPES_WITH_PLACE.has(channel.type)) {
    // It's in the thread, but what happened is that someone made one in the channel.
    return type === MessageType.ThreadStarterMessage && parent
      ? addPlace(name, parent, getChannel(parent.parent_id))
      : addPlace(name, channel, parent);
  }

  // An app's group can be named after it.
  const isNamedAfterAuthor = channel.managed && author.bot && name === getChannelName(channel);

  return channel.type === ChannelType.GroupDM && !isNamedAfterAuthor ? addPlace(name, channel) : name;
};
