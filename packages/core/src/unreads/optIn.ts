import { ChannelOverrideFlags, GuildFeature, GuildSettingsFlags } from '@core/constants';
import { isThread, sortChannels } from '@core/lib';
import type { Channel, Guild, GuildSettings } from '@core/types';
import { getOverride } from './muted';

/** Whether the user only sees the channels they picked. */
export const isOptInEnabled = (settings: GuildSettings | undefined) => {
  return Boolean((settings?.flags ?? 0) & GuildSettingsFlags.OptInChannelsOn);
};

/** The setting stays when a server stops being a community, but it does nothing there. */
export const isOptInActive = (guild: Guild | undefined, settings: GuildSettings | undefined) => {
  return isOptInEnabled(settings) && Boolean(guild?.features.includes(GuildFeature.Community));
};

/** Whether the user picked exactly this channel or category, also while all of them show. */
export const isPicked = (channelId: string | null | undefined, settings: GuildSettings | undefined) => {
  return Boolean((getOverride(settings, channelId)?.flags ?? 0) & ChannelOverrideFlags.OptInEnabled);
};

/** Whether the user picked a channel or its category. Joining a thread is enough to pick it. */
export const isOptedIn = (channel: Channel, settings: GuildSettings | undefined) => {
  if (!isOptInEnabled(settings) || isThread(channel)) {
    return true;
  }

  return isPicked(channel.id, settings) || isPicked(channel.parent_id, settings);
};

/** Pinned to the top of the channel list, or of the DMs. */
export const isFavorited = (channelId: string, settings: GuildSettings | undefined) => {
  return Boolean((getOverride(settings, channelId)?.flags ?? 0) & ChannelOverrideFlags.Favorited);
};

/**
 * Takes the channels that the user pinned out of the others. Discord shows them above the first category, and not in
 * their own one.
 */
export const splitPinnedChannels = (channels: Channel[], settings: GuildSettings | undefined) => ({
  pinned: sortChannels(channels.filter(({ id }) => isFavorited(id, settings))),
  others: channels.filter(({ id }) => !isFavorited(id, settings)),
});
