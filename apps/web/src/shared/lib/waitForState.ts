import type { StoreApi } from 'zustand';

type ReadableStore<State> = Pick<StoreApi<State>, 'getState' | 'subscribe'>;

/** Resolves once the store has it, like after a request whose answer also arrives over the gateway. */
export const waitForState = <State>(
  { getState, subscribe }: ReadableStore<State>,
  isReady: (state: State) => boolean,
) => {
  return new Promise<void>((resolve) => {
    if (isReady(getState())) {
      resolve();

      return;
    }

    const unsubscribe = subscribe((state) => {
      if (isReady(state)) {
        unsubscribe();
        resolve();
      }
    });
  });
};
