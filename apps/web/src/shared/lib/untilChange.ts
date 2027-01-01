import type { StoreApi } from 'zustand';
import { waitForState } from './waitForState';

/** It tells everyone about a change right away. When nothing really changed, it doesn't. */
const MAX_WAIT = 2000;

/** Waits until what the request changed arrives in the store. `select` gives the part that it changes. */
export const untilChange = async <State>(
  store: Pick<StoreApi<State>, 'getState' | 'subscribe'>,
  select: (state: State) => unknown,
  request: () => Promise<unknown>,
) => {
  const before = select(store.getState());
  const arrival = waitForState(store, (state) => select(state) !== before);

  await request();
  await Promise.race([arrival, new Promise((resolve) => setTimeout(resolve, MAX_WAIT))]);
};
