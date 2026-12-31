import type { Endpoints } from '@core/endpoints';
import type { AppDispatcher } from '@core/events';
import type { Gateway } from '@core/gateway';
import type { Rest } from '@core/rest';
import type { Stores } from '@core/stores';

/** What actions are made from. */
export interface ActionContext {
  endpoints: Endpoints;
  rest: Rest;
  gateway: Gateway;
  dispatcher: AppDispatcher;
  stores: Stores;
}
