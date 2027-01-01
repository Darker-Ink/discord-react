import {
  ChannelType,
  getInheritedNotificationLevel,
  getOverride,
  isForum,
  isNotifiedOfPosts,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup } from 'discord-mana';
import { useThreadItems } from '@/features/channel-list/hooks/useThreadItems';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderChannelMuteItem, renderChannelNotificationLevels } from '@/shared/lib/renderChannelNotificationItems';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface NotificationMenuProps {
  channel: Channel;
  onClose: () => void;
  'aria-label'?: string;
}

interface ChannelNotificationMenuProps extends NotificationMenuProps {
  /** Whether the whole server can be muted too. */
  hasServer?: boolean;
}

/** What makes a sound in a server's channel. */
export const ChannelNotificationMenu = ({
  channel,
  onClose,
  'aria-label': label,
  hasServer = false,
}: ChannelNotificationMenuProps) => {
  const { id, guild_id: guildId = '' } = channel;
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const override = getOverride(settings, id);
  const notifiesOfPosts = isNotifiedOfPosts(channel, settings, guild);

  return (
    <Menu
      navId="channel-notifications"
      aria-label={label ?? intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{renderChannelMuteItem(channel, override)}</MenuGroup>

      {hasServer && (
        <MenuGroup>
          {renderMuteItem({
            target: 'server',
            settings,
            onChange: (muted, duration) => void client.guilds.setMuted(guildId, muted, duration),
          })}
        </MenuGroup>
      )}

      {isForum(channel) && (
        <MenuGroup>
          <MenuCheckboxItem
            id="new-posts"
            label={intl.string(t.FORUM_NEW_POSTS_CREATED)}
            checked={notifiesOfPosts}
            action={() => void client.guilds.setPostNotifications(guildId, id, !notifiesOfPosts)}
          />
        </MenuGroup>
      )}

      {channel.type !== ChannelType.GuildVoice && (
        <MenuGroup>
          {renderChannelNotificationLevels(channel, override, getInheritedNotificationLevel(channel, settings, guild))}
        </MenuGroup>
      )}
    </Menu>
  );
};

export const ThreadNotificationMenu = ({ channel: thread, onClose, 'aria-label': label }: NotificationMenuProps) => {
  const items = useThreadItems(thread);

  return (
    <Menu
      navId="thread-notifications"
      aria-label={label ?? intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {items.join}
        {items.mute}
      </MenuGroup>

      <MenuGroup>{items.notificationOptions}</MenuGroup>
      <MenuGroup>{items.leave}</MenuGroup>
    </Menu>
  );
};
