import type { ActionContext } from '@core/actions/context';
import { DIRECT_MESSAGES, NotificationLevel, Routes } from '@core/constants';
import { isEqual } from '@core/lib';
import type { ChannelOverride, GuildSettings } from '@core/types';

export type SettingsChange = Partial<Omit<GuildSettings, 'channel_overrides' | 'guild_id' | 'version'>>;
export type OverrideChange = Partial<Omit<ChannelOverride, 'channel_id'>>;

interface Changes {
  own: SettingsChange;
  overrides: Record<string, OverrideChange>;
}

export const createDefaultSettings = (guildId: string): GuildSettings => ({
  guild_id: guildId === DIRECT_MESSAGES ? null : guildId,
  channel_overrides: {},
  message_notifications: NotificationLevel.Inherit,
  muted: false,
  mute_config: null,
  suppress_everyone: false,
  suppress_roles: false,
  hide_muted_channels: false,
});

const createDefaultOverride = (channelId: string): ChannelOverride => ({
  channel_id: channelId,
  collapsed: false,
  message_notifications: NotificationLevel.Inherit,
  muted: false,
  mute_config: null,
});

export const applyChanges = (settings: GuildSettings, { own, overrides }: Changes): GuildSettings => {
  const changed = Object.entries(overrides).map(([id, change]) => [
    id,
    { ...(settings.channel_overrides[id] ?? createDefaultOverride(id)), ...change },
  ]);

  return {
    ...settings,
    ...own,
    channel_overrides: { ...settings.channel_overrides, ...Object.fromEntries(changed) },
  };
};

/** What the changes replace, for going back to it. */
const readSame = <Value extends object>(from: Value, keys: object) => {
  return Object.fromEntries(Object.keys(keys).map((key) => [key, from[key as keyof Value]]));
};

const getUndo = (settings: GuildSettings, { own, overrides }: Changes): Changes => ({
  own: readSame(settings, own),

  overrides: Object.fromEntries(
    Object.entries(overrides).map(([id, change]) => [
      id,
      readSame(settings.channel_overrides[id] ?? createDefaultOverride(id), change),
    ]),
  ),
});

const mergeChanges = (a: Changes, b: Changes): Changes => ({
  own: { ...a.own, ...b.own },
  overrides: {
    ...a.overrides,
    ...Object.fromEntries(Object.entries(b.overrides).map(([id, change]) => [id, { ...a.overrides[id], ...change }])),
  },
});

const NOTHING: Changes = { own: {}, overrides: {} };

/** Shows changes right away, and sends only what changed. Settings that come together are one request. */
export const createSettingsSaver = ({ rest, dispatcher, stores }: ActionContext) => {
  const waiting = new Map<string, { changes: Changes; timer: ReturnType<typeof setTimeout> }>();

  const getSettings = (guildId: string) => {
    return stores.guildSettings.getState().settings[guildId] ?? createDefaultSettings(guildId);
  };

  const show = (guildId: string, changes: Changes) => {
    const settings = getSettings(guildId);
    const next = applyChanges(settings, changes);

    if (!isEqual(settings, next)) {
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', next);
    }
  };

  const send = (guildId: string, { own, overrides }: Changes) => {
    const body = { ...own, ...(Object.keys(overrides).length > 0 && { channel_overrides: overrides }) };

    return guildId === DIRECT_MESSAGES
      ? rest.patch(Routes.me.guildSettings(guildId), { body, waitsForRateLimits: true })
      : rest.patch(Routes.me.allGuildSettings, { body: { guilds: { [guildId]: body } }, waitsForRateLimits: true });
  };

  /** What waits for its request, which it's taken out for. */
  const takeWaiting = (guildId: string) => {
    const { changes = NOTHING, timer } = waiting.get(guildId) ?? {};

    clearTimeout(timer);
    waiting.delete(guildId);

    return changes;
  };

  // Another device can change something while this one still waits.
  dispatcher.subscribe('USER_GUILD_SETTINGS_UPDATE', ({ guild_id: guildId }) => {
    const id = guildId ?? DIRECT_MESSAGES;
    const changes = waiting.get(id)?.changes;

    if (changes) {
      show(id, changes);
    }
  });

  dispatcher.subscribe('LOGOUT', () => [...waiting.keys()].forEach(takeWaiting));

  return {
    /** With a delay, it goes out with the next change of the server if that comes earlier. */
    save: async (guildId: string, change: Partial<Changes>, delay = 0) => {
      // It's only to look at the server.
      if (stores.viewedRoles.getState().newMembers[guildId]) {
        const settings = applyChanges(getSettings(guildId), { ...NOTHING, ...change });

        dispatcher.dispatch('NEW_MEMBER_SETTINGS_CHANGE', { guildId, settings });

        return;
      }

      const changes = mergeChanges(takeWaiting(guildId), { ...NOTHING, ...change });
      const undo = getUndo(getSettings(guildId), { ...NOTHING, ...change });

      if (delay > 0) {
        const sendLater = () => void send(guildId, takeWaiting(guildId)).catch(() => undefined);

        waiting.set(guildId, { changes, timer: setTimeout(sendLater, delay) });
        show(guildId, changes);

        return;
      }

      show(guildId, changes);

      try {
        await send(guildId, changes);
      } catch (error) {
        show(guildId, undo);

        throw error;
      }
    },
  };
};
