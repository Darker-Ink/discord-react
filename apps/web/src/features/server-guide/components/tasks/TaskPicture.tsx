import type { NewMemberAction } from '@discord/core';
import { Emoji } from 'discord-mana';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { getChannelIcon } from '@/shared/lib/channelIcon';

interface TaskPictureProps {
  task: NewMemberAction;
  emojiClassName: string;
  iconClassName: string;
}

/** The emoji of a task, or else the icon of its channel. */
export const TaskPicture = ({ task, emojiClassName, iconClassName }: TaskPictureProps) => {
  const channel = useChannel(task.channel_id);
  const guild = useGuild(channel?.guild_id);
  const { id, name, animated } = task.emoji ?? {};

  if (id || name) {
    return <Emoji className={emojiClassName} emojiId={id} emojiName={name} animated={animated} autoplay />;
  }

  if (!channel || !guild) {
    return null;
  }

  const { Icon } = getChannelIcon(channel, guild, false);

  return (
    <span className={iconClassName}>
      <Icon size="custom" width={20} height={20} color="currentColor" />
    </span>
  );
};
