import { useEffect, useEffectEvent } from 'react';
import { useModalsStore, type ModalContextKey, type ModalStackEntry } from 'discord-mana';

/** Decides what happens when they press Escape or click next to a modal, like asking before losing changes. */
export const useCloseGuard = (modalKey: string, onCloseRequest: () => void) => {
  const requestClose = useEffectEvent(onCloseRequest);

  useEffect(() => {
    const guard = (modal: ModalStackEntry) => {
      return modal.key === modalKey ? { ...modal, onCloseRequest: () => requestClose() } : modal;
    };

    useModalsStore.setState((stacks) => {
      const guarded = Object.entries(stacks).map(([context, modals]) => [context, modals.map(guard)]);

      return Object.fromEntries(guarded) as Record<ModalContextKey, ModalStackEntry[]>;
    });
  }, [modalKey]);
};
