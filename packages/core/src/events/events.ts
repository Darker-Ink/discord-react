import type { GatewayDispatchPayload } from 'discord-api-types/v10';
import type { Dispatcher } from './dispatcher';

/** Events the client itself emits. An interface, so features and plugins can add theirs by declaration merging. */
export interface ClientEvents {
  LOGOUT: void;
}

/** Events the gateway sends, by name. */
export type GatewayEvents = {
  [Payload in GatewayDispatchPayload as `${Payload['t']}`]: Payload['d'];
};

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
