import type { GatewayDispatchPayload } from 'discord-api-types/v10';
import type { Instance } from '../instances';
import type { Dispatcher } from './dispatcher';

/** Events the client itself emits. An interface, so features and plugins can add theirs by declaration merging. */
export interface ClientEvents {
  INSTANCE_SELECT: { id: string };
  /** Also updates an instance that was added before. */
  INSTANCE_ADD: { instance: Instance };
  INSTANCE_REMOVE: { id: string };
}

/** Events the gateway sends, by name. */
export type GatewayEvents = {
  [Payload in GatewayDispatchPayload as `${Payload['t']}`]: Payload['d'];
};

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
