import type { GatewayDispatchPayload } from 'discord-api-types/v10';
import type { AccountEvents } from './gateway';

type BotEvents = {
  [Payload in GatewayDispatchPayload as `${Payload['t']}`]: Payload['d'];
};

export type GatewayEvents = Omit<BotEvents, keyof AccountEvents> & AccountEvents;
