import { hasAnyModalOpen } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';

/** These use the key themselves. */
const OVERLAYS = '[role="dialog"], [role="menu"], [role="listbox"], [role="search"]:focus-within';

/** Closes the results with escape, wherever the focus is. */
export const useSearchEscape = (onEscape: () => void) => {
  const close = useEffectEvent(onEscape);

  useEffect(() => {
    // Before anything else closes, because after that it's too late to know.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing && !hasAnyModalOpen() && !document.querySelector(OVERLAYS)) {
        event.stopPropagation();
        close();
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });

    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, []);
};
