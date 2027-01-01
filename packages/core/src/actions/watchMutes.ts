import { LONGEST_TIMEOUT } from '@core/constants';
import type { Channel, GuildSettings, Mutable } from '@core/types';
import { isMuted } from '@core/unreads';
import type { ActionContext } from './context';

const getEnd = ({ muted, mute_config: config }: Mutable) => {
  return muted && config?.end_time ? Date.parse(config.end_time) : Infinity;
};

const unmuteEnded = <Settings extends Mutable>(settings: Settings): Settings => {
  return settings.muted && !isMuted(settings) ? { ...settings, muted: false, mute_config: null } : settings;
};

const getNextEnd = (settings: GuildSettings) => {
  return Math.min(getEnd(settings), ...Object.values(settings.channel_overrides).map(getEnd));
};

const unmuteOverrides = (overrides: GuildSettings['channel_overrides']) => {
  return Object.fromEntries(Object.entries(overrides).map(([id, override]) => [id, unmuteEnded(override)]));
};

/** Timed mutes end without an event, so this updates what's shown. */
export const watchMutes = ({ dispatcher, stores }: ActionContext) => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const getAll = () => Object.values(stores.guildSettings.getState().settings);

  /** Threads that the user muted for a while. */
  const getMutedThreads = () => {
    return Object.values(stores.channels.getState().channels).filter(({ member }) => member?.muted);
  };

  const getThreadEnd = ({ member }: Channel) => (member?.muted ? getEnd(member as Mutable) : Infinity);

  const schedule = () => {
    clearTimeout(timer);

    const next = Math.min(...getAll().map(getNextEnd), ...getMutedThreads().map(getThreadEnd));

    if (Number.isFinite(next)) {
      timer = setTimeout(endMutes, Math.min(Math.max(next - Date.now(), 0) + 1, LONGEST_TIMEOUT));
    }
  };

  const endMutes = () => {
    const now = Date.now();
    const ended = getAll().filter((guild) => getNextEnd(guild) <= now);

    for (const guild of ended) {
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', {
        ...unmuteEnded(guild),
        channel_overrides: unmuteOverrides(guild.channel_overrides),
      });
    }

    for (const { guild_id: guildId = '', member } of getMutedThreads().filter(
      (thread) => getThreadEnd(thread) <= now,
    )) {
      dispatcher.dispatch('THREAD_MEMBER_UPDATE', { ...member!, muted: false, mute_config: null, guild_id: guildId });
    }

    schedule();
  };

  dispatcher.subscribe('READY', schedule);
  dispatcher.subscribe('USER_GUILD_SETTINGS_UPDATE', schedule);
  dispatcher.subscribe('THREAD_MEMBER_UPDATE', schedule);
  dispatcher.subscribe('THREAD_MEMBERSHIP_CHANGE', schedule);
  dispatcher.subscribe('THREAD_LIST_SYNC', schedule);
  dispatcher.subscribe('LOGOUT', schedule);
};
