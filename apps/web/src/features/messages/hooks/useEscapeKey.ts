import { hasAnyModalOpen } from 'discord-mana';
import { useEffect } from 'react';
import { composerStore } from '@/features/composer';

/** These use the key themselves. */
const OVERLAYS = '[role="dialog"], [role="menu"], [role="listbox"]';

const isUsed = (channelId: string) => {
  const { editing, replies } = composerStore.getState();

  return hasAnyModalOpen() || document.querySelector(OVERLAYS) || editing || replies[channelId];
};

/** Runs when escape isn't for something that's open. */
export const useEscapeKey = (channelId: string, onEscape: () => void) => {
  useEffect(() => {
    // Before anything closes, because after that it's too late to know.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing && !isUsed(channelId)) {
        onEscape();
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });

    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [channelId, onEscape]);
};
