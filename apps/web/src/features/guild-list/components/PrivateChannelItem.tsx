import { ChannelType, type Channel, type User } from '@discord/core';
import { BlobMask, getDefaultAvatarURL, NavItem } from 'discord-mana';
import { Link } from 'wouter';
import { useCallLabel, useCallState } from '@/features/direct-calls';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { getPrivateChannelLabel } from '@/features/guild-list/lib/labels';
import { getCallBadge } from '@/features/guild-list/lib/callBadge';
import { getMentionBadge } from '@/features/guild-list/lib/mentionBadge';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { PrivateChannelMenu } from '@/features/user-menu';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { getGroupIconURL } from '@/shared/lib/cdn';
import { getPrivateChannelName } from '@/shared/lib/names';
import { getChannelPath } from '@/shared/lib/routes';
import { ListItem } from './ListItem';
import styles from './PrivateChannelItem.module.css';
import { PrivateChannelTooltip } from './PrivateChannelTooltip';

const ICON_SIZE = 40;

const getIcon = (channel: Channel, [user]: (User | undefined)[]) => {
  if (channel.type === ChannelType.GroupDM) {
    return getGroupIconURL(channel, ICON_SIZE * 2);
  }

  return user ? getDefaultAvatarURL(user, ICON_SIZE) : null;
};

interface PrivateChannelItemProps {
  channel: Channel;
  isSelected: boolean;
}

/** A DM with unread messages, or the one whose call the user is in. */
export const PrivateChannelItem = ({ channel, isSelected }: PrivateChannelItemProps) => {
  const users = useRecipients(channel);
  const messageCount = useClientStore('readStates', ({ readStates }) => readStates.get(channel.id)?.mentionCount ?? 0);
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(channel.id);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <PrivateChannelMenu channelId={channel.id} {...props} />
  ));

  const call = useCallState(channel.id);
  const callKind = call.isStreaming ? 'stream' : call.mode;
  const callLabel = useCallLabel(channel.id);
  const name = getPrivateChannelName(channel, users);
  const icon = getIcon(channel, users);

  return (
    <div className={styles.channel}>
      <ListItem
        id={channel.id}
        isUnread={messageCount > 0}
        isSelected={isSelected}
        isHovered={isHovered}
        mentionCount={messageCount}
        tooltip={<PrivateChannelTooltip channelId={channel.id} name={name} />}
      >
        <BlobMask
          rounded
          {...getCallBadge(call.isActive || call.isJoined ? { kind: callKind, isJoined: call.isJoined } : null)}
          {...getMentionBadge(messageCount)}
        >
          <NavItem
            {...hoverProps}
            {...focusProps}
            tag={Link}
            role="link"
            href={getChannelPath(null, channel.id)}
            aria-label={[getPrivateChannelLabel(name, messageCount), callLabel].filter(Boolean).join(', ')}
            aria-current={isSelected ? 'page' : undefined}
            icon={icon}
            backgroundStyle="on-hover"
            selected={isSelected}
            ignoreKeyPress
            onContextMenu={openContextMenu}
          >
            {icon ? undefined : <GroupAvatar channel={channel} />}
          </NavItem>
        </BlobMask>
      </ListItem>

      {contextMenu}
    </div>
  );
};
