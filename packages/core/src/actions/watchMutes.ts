import { LONGEST_TIMEOUT } from '@core/constants';
import type { GuildSettings, Mutable } from '@core/types';
import { isMuted } from '@core/unreads';
import type { ActionContext } from './context';

const getEnd = ({ muted, mute_config: config }: Mutable) => {
  return muted && config?.end_time ? Date.parse(config.end_time) : Infinity;
};

const unmuteEnded = <Settings extends Mutable>(settings: Settings): Settings => {
  return settings.muted && !isMuted(settings) ? { ...settings, muted: false, mute_config: null } : settings;
};

const getNextEnd = (settings: GuildSettings[]) => {
  const ends = settings.flatMap((guild) => [guild, ...guild.channel_overrides]).map(getEnd);

  return Math.min(...ends);
};

/** Timed mutes end without an event, so this updates what's shown. */
export const watchMutes = ({ dispatcher, stores }: ActionContext) => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const getAll = () => Object.values(stores.guildSettings.getState().settings);

  const schedule = () => {
    clearTimeout(timer);

    const next = getNextEnd(getAll());

    if (Number.isFinite(next)) {
      timer = setTimeout(endMutes, Math.min(Math.max(next - Date.now(), 0) + 1, LONGEST_TIMEOUT));
    }
  };

  const endMutes = () => {
    const now = Date.now();
    const ended = getAll().filter((guild) => getNextEnd([guild]) <= now);

    for (const guild of ended) {
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', {
        ...unmuteEnded(guild),
        channel_overrides: guild.channel_overrides.map(unmuteEnded),
      });
    }

    schedule();
  };

  dispatcher.subscribe('READY', schedule);
  dispatcher.subscribe('USER_GUILD_SETTINGS_UPDATE', schedule);
};
