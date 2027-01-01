import type { ActionContext } from '@core/actions/context';
import { createMute } from '@core/actions/createMute';
import { ChannelOverrideFlags, GuildSettingsFlags, Routes, SECOND } from '@core/constants';
import { getOverride, isOptInEnabled } from '@core/unreads';
import { createSettingsSaver, type OverrideChange, type SettingsChange } from './createSettingsSaver';

export type { OverrideChange, SettingsChange } from './createSettingsSaver';

/** People open and close categories all the time, and nobody waits for it. */
const COLLAPSE_DELAY = 15 * SECOND;

/** For picking several channels in a row. */
const OPT_IN_DELAY = SECOND;

const { Favorited, OptInEnabled, NewPostsOn, NewPostsOff, UnreadsAllMessages, UnreadsOnlyMentions } =
  ChannelOverrideFlags;

const replaceFlags = (flags: number | undefined, removed: number, added: number) => ((flags ?? 0) & ~removed) | added;

/** Use `DIRECT_MESSAGES` as the server for DMs. */
export const createGuildSettingsActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const { save } = createSettingsSaver(context);

  const getSettings = (guildId: string) => stores.guildSettings.getState().settings[guildId];

  // The user sees it jump back when it fails.
  const update = (guildId: string, own: SettingsChange) => save(guildId, { own }).catch(() => undefined);

  const updateChannels = (guildId: string, channelIds: string[], change: OverrideChange, delay?: number) => {
    const overrides = Object.fromEntries(channelIds.map((id) => [id, change]));

    return save(guildId, { overrides }, delay).catch(() => undefined);
  };

  const replaceChannelFlags = (
    guildId: string,
    channelIds: string[],
    { removed = 0, added = 0 }: { removed?: number; added?: number },
    { own = {}, delay }: { own?: SettingsChange; delay?: number } = {},
  ) => {
    const settings = getSettings(guildId);

    const overrides = Object.fromEntries(
      channelIds.map((id) => [id, { flags: replaceFlags(getOverride(settings, id)?.flags, removed, added) }]),
    );

    return save(guildId, { own, overrides }, delay).catch(() => undefined);
  };

  const replaceGuildFlags = (guildId: string, removed: number, added: number) => {
    return update(guildId, { flags: replaceFlags(getSettings(guildId)?.flags, removed, added) });
  };

  return {
    /** For settings without their own function here, like `suppress_everyone`. */
    updateSettings: update,

    updateChannelSettings: updateChannels,

    setMuted: (guildId: string, muted: boolean, duration: number | null = null) => {
      return update(guildId, createMute(muted, duration));
    },

    setChannelMuted: (guildId: string, channelId: string, muted: boolean, duration: number | null = null) => {
      return updateChannels(guildId, [channelId], createMute(muted, duration));
    },

    /** `level` is one of `NotificationLevel`. */
    setNotificationLevel: (guildId: string, level: number) => update(guildId, { message_notifications: level }),

    setChannelNotificationLevel: (guildId: string, channelId: string, level: number) => {
      return updateChannels(guildId, [channelId], { message_notifications: level });
    },

    /** Whether every message makes channels unread, or only mentions do. Null for what the notification level does. */
    setUnreadOnEveryMessage: (guildId: string, isOn: boolean | null) => {
      const { UnreadsAllMessages: on, UnreadsOnlyMentions: off } = GuildSettingsFlags;

      return replaceGuildFlags(guildId, on | off, isOn === null ? 0 : isOn ? on : off);
    },

    setChannelUnreadOnEveryMessage: (guildId: string, channelId: string, isOn: boolean | null) => {
      const added = isOn === null ? 0 : isOn ? UnreadsAllMessages : UnreadsOnlyMentions;

      return replaceChannelFlags(guildId, [channelId], { removed: UnreadsAllMessages | UnreadsOnlyMentions, added });
    },

    /** Whether new posts in a forum notify. */
    setPostNotifications: (guildId: string, forumId: string, isOn: boolean) => {
      return replaceChannelFlags(guildId, [forumId], {
        removed: NewPostsOn | NewPostsOff,
        added: isOn ? NewPostsOn : NewPostsOff,
      });
    },

    setMutedChannelsHidden: (guildId: string, hidden: boolean) => update(guildId, { hide_muted_channels: hidden }),

    /** Shows every channel, or only the ones the user picked in "Channels & Roles". */
    setAllChannelsShown: (guildId: string, shown: boolean) => {
      const { OptInChannelsOff, OptInChannelsOn } = GuildSettingsFlags;

      return replaceGuildFlags(guildId, OptInChannelsOff | OptInChannelsOn, shown ? OptInChannelsOff : OptInChannelsOn);
    },

    /** Picks channels or whole categories in "Channels & Roles". From then on only the picked ones show. */
    setChannelsPicked: (guildId: string, channelIds: string[], isPicked: boolean) => {
      const { OptInChannelsOff, OptInChannelsOn } = GuildSettingsFlags;
      const flags = replaceFlags(getSettings(guildId)?.flags, OptInChannelsOff, OptInChannelsOn);

      return replaceChannelFlags(
        guildId,
        channelIds,
        isPicked ? { added: OptInEnabled } : { removed: OptInEnabled | Favorited },
        isOptInEnabled(getSettings(guildId)) ? { delay: OPT_IN_DELAY } : { own: { flags } },
      );
    },

    /** Pins a channel to the top of the channel list, or a DM to the top of the DMs. */
    setChannelPinned: (guildId: string, channelId: string, isPinned: boolean) => {
      return replaceChannelFlags(
        guildId,
        [channelId],
        isPinned ? { added: Favorited | OptInEnabled } : { removed: Favorited },
      );
    },

    setCategoryCollapsed: (guildId: string, channelId: string, collapsed: boolean) => {
      return updateChannels(guildId, [channelId], { collapsed }, COLLAPSE_DELAY);
    },

    setCategoriesCollapsed: (guildId: string, channelIds: string[], collapsed: boolean) => {
      return updateChannels(guildId, channelIds, { collapsed }, COLLAPSE_DELAY);
    },

    /** `flags` are `NotificationFlags`, for all servers. */
    setAccountFlags: async (flags: number) => {
      const previous = stores.guildSettings.getState().accountFlags;

      dispatcher.dispatch('NOTIFICATION_SETTINGS_UPDATE', { flags });

      try {
        await rest.patch(Routes.me.notificationSettings, { body: { flags } });
      } catch {
        dispatcher.dispatch('NOTIFICATION_SETTINGS_UPDATE', { flags: previous });
      }
    },
  };
};
