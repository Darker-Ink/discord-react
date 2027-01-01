import { ChannelType, type Channel } from '@discord/core';
import { Avatar } from 'discord-mana';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useGuild } from '@/shared/hooks/useEntities';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { getAvatarURL } from '@/shared/lib/avatars';
import { GuildPicture } from './GuildPicture';

const SIZE = 32;

const PersonPicture = ({ channel }: { channel: Channel }) => {
  const [user] = useRecipients(channel);

  return <Avatar size="SIZE_32" src={user && getAvatarURL(user, null, { size: SIZE })} aria-hidden />;
};

/** The icon of the server, or who's in the conversation. */
export const ChannelPicture = ({ channel }: { channel: Channel }) => {
  const guild = useGuild(channel.guild_id);

  if (guild) {
    return <GuildPicture guild={guild} />;
  }

  return channel.type === ChannelType.GroupDM ? <GroupAvatar channel={channel} /> : <PersonPicture channel={channel} />;
};
