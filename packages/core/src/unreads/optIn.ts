import { ChannelOverrideFlags, GuildSettingsFlags } from '@core/constants';
import { isThread } from '@core/lib';
import type { Channel, GuildSettings } from '@core/types';
import { getOverride } from './muted';

/** Whether the user only sees the channels they picked. Communities can have it. */
export const isOptInEnabled = (settings: GuildSettings | undefined) => {
  return Boolean((settings?.flags ?? 0) & GuildSettingsFlags.OptInChannelsOn);
};

/** Whether the user picked a channel or its category. Joining a thread is enough to pick it. */
export const isOptedIn = (channel: Channel, settings: GuildSettings | undefined) => {
  if (!isOptInEnabled(settings) || isThread(channel)) {
    return true;
  }

  return [channel.id, channel.parent_id].some((id) => {
    return Boolean((getOverride(settings, id)?.flags ?? 0) & ChannelOverrideFlags.OptInEnabled);
  });
};
