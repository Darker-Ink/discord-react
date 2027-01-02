import type { Channel, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, HeaderBar, HiddenVisually, Tooltip } from 'discord-mana';
import { CallVerifiedIcon } from '@/features/voice';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getUserTag } from '@/shared/lib/names';
import { DirectMessageStatus } from './DirectMessageStatus';
import styles from './DirectMessageTitle.module.css';

const RecipientAvatar = ({ user }: { user: User }) => {
  const status = useClientStore('presences', ({ presences }) => presences[user.id]?.status);

  return (
    <UserAvatar
      className={styles.avatar}
      user={useVisibleUser(user)}
      size={AvatarSizes.SIZE_20}
      status={status ?? 'offline'}
      hasStatusTooltip
    />
  );
};

export const DirectMessageTitle = ({ channel }: { channel: Channel }) => {
  const user = useUser(channel.recipient_ids?.[0]);
  const name = useChannelName(channel);

  return (
    <>
      <HiddenVisually>{intl.string(t.DIRECT_MESSAGE)}</HiddenVisually>
      {user && !user.system && <RecipientAvatar user={user} />}

      <HeaderBar.Title>
        <Tooltip text={user && getUserTag(user)} position="bottom">
          <span>{name}</span>
        </Tooltip>

        <CallVerifiedIcon channel={channel} />
      </HeaderBar.Title>

      {user && <DirectMessageStatus user={user} />}
    </>
  );
};
