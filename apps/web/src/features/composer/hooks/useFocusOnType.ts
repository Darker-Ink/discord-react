import type { ChannelTextAreaHandle } from 'discord-mana';
import { hasAnyModalOpen, useRenderWindow } from 'discord-mana';
import { useEffect, type RefObject } from 'react';

const TYPING_TARGETS = 'input, textarea, select, [contenteditable="true"]';

/** Space presses these. */
const BUTTONS = 'button, a, [role="button"], [role="switch"], [role="menuitem"]';

const isPaste = ({ key, ctrlKey, metaKey }: KeyboardEvent) => (ctrlKey || metaKey) && key.toLowerCase() === 'v';

const isText = ({ key, ctrlKey, metaKey, altKey }: KeyboardEvent) => {
  return [...key].length === 1 && !ctrlKey && !metaKey && !altKey;
};

const isForInput = (event: KeyboardEvent) => {
  const target = event.target as Element;

  if (event.defaultPrevented || hasAnyModalOpen() || target.closest(TYPING_TARGETS)) {
    return false;
  }

  return isPaste(event) || (isText(event) && !(event.key === ' ' && target.closest(BUTTONS)));
};

/** Typing anywhere goes to the input. The key that was pressed still gets there, since the focus moves first. */
export const useFocusOnType = (editorRef: RefObject<ChannelTextAreaHandle | null>, isEnabled = true) => {
  const view = useRenderWindow();

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (isForInput(event)) {
        editorRef.current?.focus();
      }
    };

    view.addEventListener('keydown', onKeyDown);

    return () => view.removeEventListener('keydown', onKeyDown);
  }, [view, editorRef, isEnabled]);
};
