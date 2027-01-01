import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

type HeaderPopout = 'pins' | 'threads';

/** Which list is open from the channel's header. Links in messages open them too. */
const store = createStore<{ open: HeaderPopout | null }>(() => ({ open: null }));

export const openHeaderPopout = (name: HeaderPopout) => store.setState({ open: name });

/** For the channel that's about to open. */
export const openHeaderPopoutNext = (name: HeaderPopout) => setTimeout(() => openHeaderPopout(name));

const closeHeaderPopout = (name: HeaderPopout) => {
  if (store.getState().open === name) {
    store.setState({ open: null });
  }
};

/** Give it to the `Popout` of the button. */
export const useHeaderPopout = (name: HeaderPopout) => {
  const shouldShow = useStore(store, ({ open }) => open === name);

  // The next channel starts without it.
  useEffect(() => () => closeHeaderPopout(name), [name]);

  return useMemo(
    () => ({
      shouldShow,
      onRequestOpen: () => openHeaderPopout(name),
      onRequestClose: () => closeHeaderPopout(name),
    }),
    [shouldShow, name],
  );
};
