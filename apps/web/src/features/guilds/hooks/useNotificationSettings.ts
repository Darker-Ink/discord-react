import { useState } from 'react';
import { updateNotificationSettings } from '@/features/guilds/lib/actions';
import type {
  ChannelNotificationSettings,
  GuildNotificationSettings,
} from '@/features/guilds/lib/notificationSettings';
import { getChannelOverride } from '@/features/guilds/lib/notificationSettings';

/** A server's notification settings. Every change is saved right away. */
export const useNotificationSettings = (guildId: string, initial: GuildNotificationSettings) => {
  const [settings, setSettings] = useState(initial);

  const update = (changes: Partial<Omit<GuildNotificationSettings, 'channel_overrides'>>) => {
    setSettings((current) => ({ ...current, ...changes }));
    void updateNotificationSettings(guildId, changes);
  };

  const updateChannel = (channelId: string, changes: Partial<ChannelNotificationSettings>) => {
    setSettings((current) => ({
      ...current,
      channel_overrides: {
        ...current.channel_overrides,
        [channelId]: { ...getChannelOverride(current, channelId), ...changes },
      },
    }));

    void updateNotificationSettings(guildId, { channel_overrides: { [channelId]: changes } });
  };

  return { settings, update, updateChannel };
};

export type NotificationSettingsState = ReturnType<typeof useNotificationSettings>;
