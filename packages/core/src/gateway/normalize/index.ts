import type { AppDispatcher, AppEvents } from '@core/events';
import { toGuildBundle } from './guild';
import type { RawGuild, RawReady, RawReadySupplemental, RawVoiceState } from './rawTypes';
import { normalizeReady, normalizeReadySupplemental } from './ready';

export { toChannel, toMember, toPresence, toVoiceState } from './entities';
export type { GuildBundle } from './guild';
export type { RawChannel, RawMember, RawPresence, RawVoiceState } from './rawTypes';
export type { ReadyPayload, ReadySupplementalPayload } from './ready';

/** Dispatches a gateway event in the shape the stores use. Most are used as they come. */
export const normalizeEvent = (dispatcher: AppDispatcher, name: string, data: unknown) => {
  switch (name) {
    case 'READY':
      dispatcher.dispatch('READY', normalizeReady(data as RawReady));

      break;

    case 'READY_SUPPLEMENTAL':
      dispatcher.dispatch('READY_SUPPLEMENTAL', normalizeReadySupplemental(data as RawReadySupplemental));

      break;

    case 'GUILD_CREATE':
      // Sent for servers that are down too.
      if (!(data as RawGuild).unavailable) {
        dispatcher.dispatch('GUILD_CREATE', toGuildBundle(data as RawGuild));
      }

      break;

    case 'VOICE_STATE_UPDATE':
      dispatcher.dispatch('VOICE_STATE_UPDATE_BATCH', { voice_states: [data as RawVoiceState] });

      break;

    default:
      (dispatcher.dispatch as (name: string, data: unknown) => void)(name as keyof AppEvents, data);
  }
};
