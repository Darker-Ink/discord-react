import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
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
      <ChannelWelcomeDescription>{intl.format(t.BEGINNING_GROUP_DM, { name })}</ChannelWelcomeDescription>

      {/* They don't do anything yet. */}
      <div className={styles.buttons}>
        <Button text={intl.string(t.INVITE_TO_GROUP_DM)} icon={GroupPlusIcon} />
        <Button text={intl.string(t.EDIT_GDM)} icon={PencilIcon} variant="secondary" />
      </div>
    </ChannelWelcomeContainer>
  );
};
