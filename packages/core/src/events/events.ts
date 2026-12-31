import type { GatewayDispatchPayload } from 'discord-api-types/v10';
import type { Dispatcher } from './dispatcher';

/** Events that don't come from the gateway. Plugins can add their own with declaration merging. */
export interface ClientEvents {
  LOGOUT: void;
}

export type GatewayEvents = {
  [Payload in GatewayDispatchPayload as `${Payload['t']}`]: Payload['d'];
};

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
