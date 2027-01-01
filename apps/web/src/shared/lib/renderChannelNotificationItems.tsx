import { ChannelType, NotificationLevel, type Channel, type ChannelOverride } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { client } from './client';
import { renderMuteItem } from './renderMuteItem';
import {
  renderNotificationItem,
  renderNotificationLevels,
  type NotificationLevelOptions,
} from './renderNotificationItem';

type Options = [channel: Channel, override: ChannelOverride | undefined, inheritedLevel?: number];

const getLevelOptions = (...[channel, override, inheritedLevel]: Options): NotificationLevelOptions => {
  const { id, type, guild_id: guildId = '', parent_id: parentId } = channel;

  return {
    level: override?.message_notifications ?? NotificationLevel.Inherit,
    inheritedLabel: intl.string(parentId ? t.FORM_LABEL_DEFAULT_CATEGORY : t.FORM_LABEL_DEFAULT),
    inheritedLevel,
    isStage: type === ChannelType.GuildStageVoice,
    onChange: (level) => void client.guilds.setChannelNotificationLevel(guildId, id, level),
  };
};

/** The menu item for what notifies in a server's channel. Menus read their children, so this can't be a component. */
export const renderChannelNotificationItem = (...options: Options) => {
  return renderNotificationItem(getLevelOptions(...options));
};

/** What's in that item, without it. */
export const renderChannelNotificationLevels = (...options: Options) => {
  return renderNotificationLevels(getLevelOptions(...options));
};

export const renderChannelMuteItem = (
  { id, guild_id: guildId = '' }: Channel,
  override: ChannelOverride | undefined,
) => {
  return renderMuteItem({
    target: 'channel',
    settings: override,
    onChange: (muted, duration) => void client.guilds.setChannelMuted(guildId, id, muted, duration),
  });
};

/** The same with one to mute the channel. */
export const renderChannelNotificationItems = (...options: Options) => {
  const [channel, override] = options;

  return [renderChannelMuteItem(channel, override), renderChannelNotificationItem(...options)];
};
