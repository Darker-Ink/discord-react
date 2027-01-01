import { hasAnyModalOpen, useRenderWindow, type ExpressionPickerHandle, type ExpressionPickerView } from 'discord-mana';
import { useEffect, type RefObject } from 'react';

const SHORTCUTS: Record<string, ExpressionPickerView> = { e: 'emoji', g: 'gif', s: 'sticker' };

/** Ctrl or Cmd with E, G or S opens a picker of the message input, or closes it. */
export const usePickerShortcuts = (pickerRef: RefObject<ExpressionPickerHandle | null>) => {
  const view = useRenderWindow();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey;
      const picker = isShortcut ? SHORTCUTS[event.key.toLowerCase()] : undefined;

      if (picker && !event.defaultPrevented && !hasAnyModalOpen()) {
        event.preventDefault();
        pickerRef.current?.toggle(picker);
      }
    };

    view.addEventListener('keydown', onKeyDown);

    return () => view.removeEventListener('keydown', onKeyDown);
  }, [view, pickerRef]);
};
