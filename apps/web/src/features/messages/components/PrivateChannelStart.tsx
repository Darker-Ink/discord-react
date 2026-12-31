import { ChannelType, type Channel, type User } from '@discord-react/core';
import {
  AvatarSizes,
  ChannelWelcomeContainer,
  ChannelWelcomeDescription,
  ChannelWelcomeHeader,
  GroupIcon,
  Text,
} from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getGroupIconURL } from '@/shared/lib/cdn';
import styles from './PrivateChannelStart.module.css';

const ICON_SIZE = 80;

const RecipientAvatar = ({ user }: { user: User }) => (
  <UserAvatar user={useVisibleUser(user)} size={AvatarSizes.SIZE_80} />
);

const GroupStart = ({ channel }: { channel: Channel }) => {
  const name = useChannelName(channel);
  const icon = getGroupIconURL(channel, ICON_SIZE * 2);

  return (
    <ChannelWelcomeContainer channelId={channel.id}>
      {icon ? (
        <img className={styles.icon} src={icon} alt="" />
      ) : (
        <div className={styles.icon}>
          <GroupIcon size="custom" width={40} height={40} color="currentColor" />
        </div>
      )}

      <ChannelWelcomeHeader>{name}</ChannelWelcomeHeader>

      <ChannelWelcomeDescription>
        Welcome to the beginning of the <strong>{name}</strong> group.
      </ChannelWelcomeDescription>
    </ChannelWelcomeContainer>
  );
};

/** Above the first message of a DM or group DM. */
export const PrivateChannelStart = ({ channel }: { channel: Channel }) => {
  const name = useChannelName(channel);
  const [recipient] = useRecipients(channel);

  if (channel.type === ChannelType.GroupDM) {
    return <GroupStart channel={channel} />;
  }

  return (
    <ChannelWelcomeContainer channelId={channel.id}>
      {recipient && <RecipientAvatar user={recipient} />}
      <ChannelWelcomeHeader>{name}</ChannelWelcomeHeader>

      {recipient && (
        <Text variant="heading-xl/medium" color="text-default" className={styles.username}>
          {recipient.username}
        </Text>
      )}

      <ChannelWelcomeDescription>
        This is the beginning of your direct message history with <strong>{name}</strong>.
      </ChannelWelcomeDescription>
    </ChannelWelcomeContainer>
  );
};
