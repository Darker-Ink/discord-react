import type { AppDispatcher } from '../events';
import { isRecord } from '../isRecord';
import { readStorage, writeStorage } from '../storage';
import { createEventStore } from '../stores';
import { DEFAULT_INSTANCE, INSTANCE_PRESETS } from './presets';
import type { Instance } from './types';

export interface InstanceState {
  current: Instance;
  /** Instances the user added, without the presets. */
  saved: Instance[];
}

const STORAGE_KEY = 'discord-react:instances';

const findInstance = (saved: Instance[], id: unknown) =>
  [...INSTANCE_PRESETS, ...saved].find((instance) => instance.id === id);

// The current instance follows the list: updated along with it, and back to the default when it's gone.
const withSaved = (saved: Instance[], currentId: unknown): InstanceState => ({
  current: findInstance(saved, currentId) ?? DEFAULT_INSTANCE,
  saved,
});

const without = (saved: Instance[], id: string) => saved.filter((instance) => instance.id !== id);

const bindInstanceStore = createEventStore<InstanceState>({
  initialState: { current: DEFAULT_INSTANCE, saved: [] },
  handlers: {
    INSTANCE_SELECT: (state, { id }) => ({ current: findInstance(state.saved, id) ?? state.current }),
    INSTANCE_ADD: ({ current, saved }, { instance }) =>
      withSaved([...without(saved, instance.id), instance], current.id),
    INSTANCE_REMOVE: ({ current, saved }, { id }) => withSaved(without(saved, id), current.id),
  },
});

const loadInstances = () => {
  const stored = readStorage(STORAGE_KEY);
  if (!isRecord(stored) || !Array.isArray(stored.saved)) return undefined;
  return withSaved(stored.saved as Instance[], stored.currentId);
};

export const createInstanceStore = (dispatcher: AppDispatcher) => {
  const store = bindInstanceStore(dispatcher, loadInstances());
  store.subscribe(({ current, saved }) => writeStorage(STORAGE_KEY, { currentId: current.id, saved }));
  return store;
};
