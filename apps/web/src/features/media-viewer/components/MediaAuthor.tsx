import type { Message } from '@discord/core';
import { createResolver, getMessageAuthor, MediaViewerAuthor, type APIMessage } from 'discord-mana';
import { useChannel } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { getAvatarURL } from '@/shared/lib/avatars';

interface MediaAuthorProps {
  message: Message;
  className: string;
}

/** Who sent what the viewer shows. */
export const MediaAuthor = ({ message, className }: MediaAuthorProps) => {
  const channel = useChannel(message.channel_id);
  const guildId = channel?.guild_id;
  const resolver = createResolver(useResolvers(guildId), null);

  if (!channel) {
    return null;
  }

  return (
    <MediaViewerAuthor
      message={message as APIMessage}
      author={getMessageAuthor(message.author, resolver, null, guildId)}
      avatarUrl={getAvatarURL(message.author, guildId, { size: 40 })}
      channel={channel}
      className={className}
    />
  );
};
