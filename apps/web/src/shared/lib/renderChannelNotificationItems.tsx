import { NotificationLevel, type Channel, type ChannelOverride } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { client } from './client';
import { renderMuteItem } from './renderMuteItem';
import { renderNotificationItem } from './renderNotificationItem';

/** The menu items for a server's channel. Menus read their children, so this can't be a component. */
export const renderChannelNotificationItems = (
  { id, guild_id: guildId = '', parent_id: parentId }: Channel,
  override: ChannelOverride | undefined,
  inheritedLevel?: number,
) => [
  renderMuteItem({
    target: 'channel',
    settings: override,
    onChange: (muted, duration) => void client.guilds.setChannelMuted(guildId, id, muted, duration),
  }),

  renderNotificationItem({
    level: override?.message_notifications ?? NotificationLevel.Inherit,
    inheritedLabel: intl.string(parentId ? t.FORM_LABEL_DEFAULT_CATEGORY : t.FORM_LABEL_DEFAULT),
    inheritedLevel,
    onChange: (level) => void client.guilds.setChannelNotificationLevel(guildId, id, level),
  }),
];
