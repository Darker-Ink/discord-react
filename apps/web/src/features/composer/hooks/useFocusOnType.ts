import type { ChannelTextAreaHandle } from 'discord-mana';
import { AccessibilityPreferencesContext, hasAnyModalOpen, useRenderWindow } from 'discord-mana';
import { useContext, useEffect, useEffectEvent, type RefObject } from 'react';
import { canFocusEditor, isForEditor } from '@/features/composer/lib/typingKeys';

/** Typing anywhere goes to the input. The key that was pressed still gets there, since the focus moves first. */
export const useFocusOnType = (editorRef: RefObject<ChannelTextAreaHandle | null>, isEnabled = true) => {
  const view = useRenderWindow();
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const editor = editorRef.current;

    if (!editor || event.defaultPrevented || hasAnyModalOpen() || !canFocusEditor(view.document)) {
      return;
    }

    if (!isForEditor(event, view.document, keyboardModeEnabled)) {
      return;
    }

    editor.focus();

    // Tab would go on to what's after it.
    if (event.key === 'Tab') {
      event.preventDefault();
    }

    if (event.key === 'Enter' && !event.shiftKey && !event.altKey) {
      editor.submit(event);
    }
  });

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const listener = (event: KeyboardEvent) => onKeyDown(event);

    view.addEventListener('keydown', listener);

    return () => view.removeEventListener('keydown', listener);
  }, [view, isEnabled]);
};
