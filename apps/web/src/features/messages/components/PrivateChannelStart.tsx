import { ChannelType, hasFlag, INTERVIEW_CHANNEL_FLAG, type Channel, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AvatarSizes,
  ChannelWelcomeContainer,
  ChannelWelcomeDescription,
  ChannelWelcomeHeader,
  Heading,
} from 'discord-mana';
import { InterviewStart } from '@/features/members';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getUserTag } from '@/shared/lib/names';
import { GroupStart } from './GroupStart';
import styles from './PrivateChannelStart.module.css';
import { RecipientActions } from './RecipientActions';

const RecipientAvatar = ({ user }: { user: User }) => (
  <UserAvatar user={useVisibleUser(user)} size={AvatarSizes.SIZE_80} />
);

/** Above the first message of a DM or group DM. */
export const PrivateChannelStart = ({ channel }: { channel: Channel }) => {
  const name = useChannelName(channel);
  const [recipient] = useRecipients(channel);

  if (channel.type === ChannelType.GroupDM) {
    return hasFlag(channel.flags, INTERVIEW_CHANNEL_FLAG) ? (
      <InterviewStart channel={channel} />
    ) : (
      <GroupStart channel={channel} />
    );
  }

  return (
    <ChannelWelcomeContainer channelId={channel.id}>
      {recipient && <RecipientAvatar user={recipient} />}
      <ChannelWelcomeHeader>{name}</ChannelWelcomeHeader>

      {recipient && !recipient.system && (
        <Heading variant="heading-xl/medium" className={styles.username}>
          {getUserTag(recipient)}
        </Heading>
      )}

      <ChannelWelcomeDescription>
        {recipient?.system ? intl.string(t.SYSTEM_DM_EMPTY_MESSAGE) : intl.format(t.BEGINNING_DM, { username: name })}
      </ChannelWelcomeDescription>

      {recipient && !recipient.system && <RecipientActions channel={channel} user={recipient} />}
    </ChannelWelcomeContainer>
  );
};
