import { ChannelType, type Channel, type User } from '@discord-react/core';
import { BlobMask, getDefaultAvatarURL, NavItem } from 'discord-mana';
import { Link } from 'wouter';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/features/guild-list/hooks/useRovingFocus';
import { getPrivateChannelLabel } from '@/features/guild-list/lib/labels';
import { getMentionBadge } from '@/features/guild-list/lib/mentionBadge';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { PrivateChannelMenu } from '@/shared/components/PrivateChannelMenu';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { getGroupIconURL } from '@/shared/lib/cdn';
import { getPrivateChannelName } from '@/shared/lib/names';
import { getChannelPath } from '@/shared/lib/routes';
import { ListItem } from './ListItem';
import styles from './PrivateChannelItem.module.css';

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

/** A DM with unread messages. */
export const PrivateChannelItem = ({ channel, isSelected }: PrivateChannelItemProps) => {
  const users = useRecipients(channel);
  const messageCount = useClientStore('readStates', ({ readStates }) => readStates[channel.id]?.mentionCount ?? 0);
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(channel.id);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <PrivateChannelMenu channelId={channel.id} {...props} />
  ));

  const name = getPrivateChannelName(channel, users);
  const icon = getIcon(channel, users);

  return (
    <div className={styles.channel}>
      <ListItem
        id={channel.id}
        isUnread
        isSelected={isSelected}
        isHovered={isHovered}
        mentionCount={messageCount}
        tooltip={name}
      >
        <BlobMask rounded {...getMentionBadge(messageCount)}>
          <NavItem
            {...hoverProps}
            {...focusProps}
            tag={Link}
            role="link"
            href={getChannelPath(null, channel.id)}
            aria-label={getPrivateChannelLabel(name, messageCount)}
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
