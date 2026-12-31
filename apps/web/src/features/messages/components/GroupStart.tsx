import type { Channel } from '@discord-react/core';
import {
  Button,
  ChannelWelcomeContainer,
  ChannelWelcomeDescription,
  ChannelWelcomeHeader,
  GroupPlusIcon,
  PencilIcon,
} from 'discord-mana';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import styles from './GroupStart.module.css';

/** Above the first message of a group DM. */
export const GroupStart = ({ channel }: { channel: Channel }) => {
  const name = useChannelName(channel);

  return (
    <ChannelWelcomeContainer channelId={channel.id}>
      <GroupAvatar channel={channel} size={80} />
      <ChannelWelcomeHeader>{name}</ChannelWelcomeHeader>

      <ChannelWelcomeDescription>
        Welcome to the beginning of the <strong>{name}</strong> group.
      </ChannelWelcomeDescription>

      {/* They don't do anything yet. */}
      <div className={styles.buttons}>
        <Button text="Invite to Group DM" icon={GroupPlusIcon} />
        <Button text="Edit Group" icon={PencilIcon} variant="secondary" />
      </div>
    </ChannelWelcomeContainer>
  );
};
