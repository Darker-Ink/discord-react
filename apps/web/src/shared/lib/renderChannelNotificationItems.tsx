import { NotificationLevel, type Channel, type ChannelOverride } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { client } from './client';
import { renderMuteItem } from './renderMuteItem';
import { renderNotificationItem } from './renderNotificationItem';

type Options = [channel: Channel, override: ChannelOverride | undefined, inheritedLevel?: number];

/** The menu item for what notifies in a server's channel. Menus read their children, so this can't be a component. */
export const renderChannelNotificationItem = (...[channel, override, inheritedLevel]: Options) => {
  const { id, guild_id: guildId = '', parent_id: parentId } = channel;

  return renderNotificationItem({
    level: override?.message_notifications ?? NotificationLevel.Inherit,
    inheritedLabel: intl.string(parentId ? t.FORM_LABEL_DEFAULT_CATEGORY : t.FORM_LABEL_DEFAULT),
    inheritedLevel,
    onChange: (level) => void client.guilds.setChannelNotificationLevel(guildId, id, level),
  });
};

/** The same with one to mute the channel. */
export const renderChannelNotificationItems = (...[channel, override, inheritedLevel]: Options) => [
  renderMuteItem({
    target: 'channel',
    settings: override,

    onChange: (muted, duration) =>
      void client.guilds.setChannelMuted(channel.guild_id ?? '', channel.id, muted, duration),
  }),

  renderChannelNotificationItem(channel, override, inheritedLevel),
];
