import { ChannelType, type Channel, type User } from '@discord/core';
import clsx from 'clsx';
import { AvatarSizes } from 'discord-mana';
import { useChannelRow } from '@/features/channel-list/hooks/useChannelRow';
import { ChannelName } from '@/features/channel-list/components/ChannelName';
import styles from '@/features/channel-list/components/ChannelRow.module.css';
import type { ChannelItem } from '@/features/channel-list/lib/listItems';
import { useChannelPath } from '@/features/channel-list/lib/listPlace';
import { getRowLabel } from '@/features/channel-list/lib/rowLabel';
import { PrivateChannelMenu } from '@/features/user-menu';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { ListRow } from '@/shared/components/ListRow';
import { MentionBadge } from '@/shared/components/MentionBadge';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useUser } from '@/shared/hooks/useEntities';
import { useIsTyping } from '@/shared/hooks/useIsTyping';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import rowStyles from './FavoriteConversationRow.module.css';

const PersonAvatar = ({ channel, user }: { channel: Channel; user: User }) => {
  const visibleUser = useVisibleUser(user);
  const status = useClientStore('presences', ({ presences }) => presences[user.id]?.status);
  const isTyping = useIsTyping(channel.id);

  return (
    <UserAvatar
      user={visibleUser}
      size={AvatarSizes.SIZE_20}
      status={user.system ? undefined : (status ?? 'offline')}
      isTyping={isTyping}
      hasStatusTooltip
    />
  );
};

const PeopleAvatar = ({ channel }: { channel: Channel }) => {
  const isOnline = useClientStore('presences', ({ presences }) => {
    return (channel.recipient_ids ?? []).some((id) => presences[id]?.status === 'online');
  });

  return <GroupAvatar channel={channel} size={20} isOnline={isOnline} isTyping={useIsTyping(channel.id)} />;
};

interface FavoriteConversationRowProps extends ChannelItem {
  isSelected: boolean;
  height: number;
}

/** A DM or group on the Favorites page. It looks like the channels around it. */
export const FavoriteConversationRow = ({
  channel,
  isSelected,
  isUnread,
  isMuted,
  mentionCount,
  isLowImportance,
  height,
}: FavoriteConversationRowProps) => {
  const ownName = useChannelName(channel);
  const user = useUser(channel.recipient_ids?.[0]);
  const isGroup = channel.type === ChannelType.GroupDM;
  const name = isGroup && channel.name ? channel.name : ownName;
  const getPath = useChannelPath();
  const { dragProps, dragClassName } = useChannelRow(channel);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <PrivateChannelMenu channelId={channel.id} onClose={onClose} />
  ));

  return (
    <>
      <ListRow
        id={channel.id}
        className={clsx(
          isSelected && styles.selected,
          isUnread && !isMuted && styles.unread,
          isMuted && !isSelected && styles.muted,
          dragClassName,
        )}
        dragProps={dragProps}
        href={getPath(channel)}
        label={getRowLabel({ channel: { ...channel, name }, isUnread, mentionCount })}
        height={height}
        isSelected={isSelected}
        isUnread={isUnread}
        isMuted={isMuted}
        onContextMenu={openContextMenu}
        trailing={
          mentionCount > 0 && <MentionBadge count={mentionCount} isLowImportance={isLowImportance} aria-hidden />
        }
      >
        <div className={rowStyles.avatar}>
          {isGroup && <PeopleAvatar channel={channel} />}
          {!isGroup && user && <PersonAvatar channel={channel} user={user} />}
        </div>

        <ChannelName name={name} />
      </ListRow>

      {contextMenu}
    </>
  );
};
