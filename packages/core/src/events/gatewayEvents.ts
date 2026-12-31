import type { GatewayDispatchPayload } from 'discord-api-types/v10';
import type { AccountEvents } from './gateway';

type BotEvents = {
  [Payload in GatewayDispatchPayload as `${Payload['t']}`]: Payload['d'];
};

/** Turned into another event before it's dispatched. */
type ReplacedEvents = 'VOICE_STATE_UPDATE';

export type GatewayEvents = Omit<BotEvents, keyof AccountEvents | ReplacedEvents> & AccountEvents;
