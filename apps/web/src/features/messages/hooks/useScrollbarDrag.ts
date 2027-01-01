import { useRenderWindow } from 'discord-mana';
import { useEffect } from 'react';
import type { ScrollElements } from '@/features/messages/lib/createScrollElements';

/** Tells when the user takes the scrollbar of the messages, and when they let it go. */
export const useScrollbarDrag = (elements: ScrollElements, onChange: (isDragging: boolean) => void) => {
  const view = useRenderWindow();

  useEffect(() => {
    const node = elements.scroller?.getScrollerNode();
    let isDragging = false;

    // The messages have their own elements, so only the scrollbar and the empty space count.
    const handleDown = ({ target }: PointerEvent) => {
      if (target === node) {
        isDragging = true;
        onChange(true);
      }
    };

    // Not every browser tells when a scrollbar was let go, but all do when the pointer moves after that.
    const handleMove = ({ buttons }: PointerEvent) => {
      if (isDragging && buttons === 0) {
        isDragging = false;
        onChange(false);
      }
    };

    node?.addEventListener('pointerdown', handleDown);
    view.addEventListener('pointermove', handleMove);
    view.addEventListener('pointerup', handleMove);

    return () => {
      node?.removeEventListener('pointerdown', handleDown);
      view.removeEventListener('pointermove', handleMove);
      view.removeEventListener('pointerup', handleMove);
    };
  }, [view, elements, onChange]);
};
