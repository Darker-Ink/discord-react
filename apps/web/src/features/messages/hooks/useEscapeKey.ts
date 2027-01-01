import { hasAnyModalOpen, useRenderWindow } from 'discord-mana';
import { useEffect } from 'react';
import { composerStore } from '@/features/composer';

/** These use the key themselves. */
const OVERLAYS = '[role="dialog"], [role="menu"], [role="listbox"]';

const isUsed = (document: Document, channelId: string) => {
  const { editing, replies } = composerStore.getState();

  return hasAnyModalOpen() || document.querySelector(OVERLAYS) || editing || replies[channelId];
};

/** Runs when escape isn't for something that's open. */
export const useEscapeKey = (channelId: string, onEscape: () => void) => {
  const view = useRenderWindow();

  useEffect(() => {
    // Before anything closes, because after that it's too late to know.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing && !isUsed(view.document, channelId)) {
        onEscape();
      }
    };

    view.addEventListener('keydown', onKeyDown, { capture: true });

    return () => view.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [view, channelId, onEscape]);
};
