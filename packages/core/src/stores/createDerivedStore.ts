import { createStore, type StoreApi } from 'zustand/vanilla';

/**
 * A store that follows others, for things that would be too slow to work out while rendering. `calculate` runs once
 * after an event, however many stores that changed. It gets the last result, to keep the parts that are the same.
 */
export const createDerivedStore = <State extends object>(
  sources: Pick<StoreApi<unknown>, 'subscribe'>[],
  initialState: State,
  calculate: (previous: State) => State,
): StoreApi<State> => {
  const store = createStore<State>(() => initialState);
  let isScheduled = false;

  const update = () => {
    isScheduled = false;
    store.setState(calculate);
  };

  const schedule = () => {
    if (!isScheduled) {
      isScheduled = true;
      queueMicrotask(update);
    }
  };

  for (const source of sources) {
    source.subscribe(schedule);
  }

  return store;
};
