import { isMac } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';

const SHORTCUTS = {
  /** Ctrl+Enter, or Command+Enter on a Mac. */
  accept: (event: KeyboardEvent) => event.key === 'Enter' && (isMac() ? event.metaKey : event.ctrlKey),

  decline: (event: KeyboardEvent) => event.key === 'Escape',

  /** With Shift it doesn't ring. */
  start: (event: KeyboardEvent) => event.code === 'Quote' && event.ctrlKey,
};

/** Keys for calls that work everywhere. When more than one call waits for them, only one gets them. */
export const useCallShortcut = (shortcut: keyof typeof SHORTCUTS, onPress: (event: KeyboardEvent) => void) => {
  const handlePress = useEffectEvent(onPress);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (SHORTCUTS[shortcut](event) && !event.defaultPrevented && !event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        handlePress(event);
      }
    };

    // Before the chat and the modals, which also close with Escape.
    window.addEventListener('keydown', onKeyDown, { capture: true });

    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [shortcut]);
};
