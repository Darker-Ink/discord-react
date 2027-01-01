import type { AppDispatcher, AppEvents } from '@core/events';
import { toGuildSettings } from './entities';
import { isUnavailable, toGuildBundle } from './guild';
import type { RawGuild, RawGuildSettings, RawReady, RawReadySupplemental, RawVoiceState } from './rawTypes';
import { normalizeReady, normalizeReadySupplemental } from './ready';

export { toChannel, toMember, toPresence, toVoiceState } from './entities';
export type { GuildBundle } from './guild';

export type {
  ArrivedChannel,
  RawActivityInstance,
  RawChannel,
  RawMember,
  RawPresence,
  RawVoiceState,
} from './rawTypes';

export type { ReadyPayload, ReadySupplementalPayload } from './ready';

/** They're also sent for servers that are down. */
const addGuild = (dispatcher: AppDispatcher, guild: RawGuild) => {
  if (isUnavailable(guild)) {
    dispatcher.dispatch('GUILD_UNAVAILABLE', { guildId: guild.id });
  } else {
    dispatcher.dispatch('GUILD_CREATE', toGuildBundle(guild));
  }
};

/** Dispatches a gateway event in the shape the stores use. Most are used as they come. */
export const normalizeEvent = (dispatcher: AppDispatcher, name: string, data: unknown) => {
  switch (name) {
    case 'READY':
      dispatcher.dispatch('READY', normalizeReady(data as RawReady));

      break;

    case 'READY_SUPPLEMENTAL':
      dispatcher.dispatch('READY_SUPPLEMENTAL', normalizeReadySupplemental(data as RawReadySupplemental));

      break;

    // The server that was open last, when it's asked for. It comes before `READY`.
    case 'INITIAL_GUILD':
      addGuild(dispatcher, data as RawGuild);

      break;

    case 'GUILD_CREATE':
      addGuild(dispatcher, data as RawGuild);

      break;

    case 'VOICE_STATE_UPDATE':
      dispatcher.dispatch('VOICE_STATE_UPDATE_BATCH', { voice_states: [data as RawVoiceState] });

      break;

    case 'USER_GUILD_SETTINGS_UPDATE':
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', toGuildSettings(data as RawGuildSettings));

      break;

    default:
      (dispatcher.dispatch as (name: string, data: unknown) => void)(name as keyof AppEvents, data);
  }
};
