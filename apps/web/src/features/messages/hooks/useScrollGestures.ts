import { useRenderWindow } from 'discord-mana';
import { useEffect } from 'react';
import type { ScrollElements } from '@/features/messages/lib/createScrollElements';

interface ScrollGestures {
  elements: ScrollElements;

  /** When the user starts to scroll. */
  onStart: () => void;

  /** When the user takes the scrollbar, and when they let it go. */
  onDragChange: (isDragging: boolean) => void;
}

const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End', ' ']);

/** Tells when the user scrolls the messages, before they move. */
export const useScrollGestures = ({ elements, onStart, onDragChange }: ScrollGestures) => {
  const view = useRenderWindow();

  useEffect(() => {
    const node = elements.scroller?.getScrollerNode();
    let isDragging = false;

    const handleKey = ({ key }: KeyboardEvent) => {
      if (SCROLL_KEYS.has(key)) {
        onStart();
      }
    };

    // The messages have their own elements, so only the scrollbar and the empty space count.
    const handleDown = ({ target }: PointerEvent) => {
      if (target === node) {
        isDragging = true;
        onStart();
        onDragChange(true);
      }
    };

    // Not every browser tells when a scrollbar was let go, but all do when the pointer moves after that.
    const handleMove = ({ buttons }: PointerEvent) => {
      if (isDragging && buttons === 0) {
        isDragging = false;
        onDragChange(false);
      }
    };

    node?.addEventListener('wheel', onStart, { passive: true });
    node?.addEventListener('touchmove', onStart, { passive: true });
    node?.addEventListener('keydown', handleKey);
    node?.addEventListener('pointerdown', handleDown);
    view.addEventListener('pointermove', handleMove);
    view.addEventListener('pointerup', handleMove);

    return () => {
      node?.removeEventListener('wheel', onStart);
      node?.removeEventListener('touchmove', onStart);
      node?.removeEventListener('keydown', handleKey);
      node?.removeEventListener('pointerdown', handleDown);
      view.removeEventListener('pointermove', handleMove);
      view.removeEventListener('pointerup', handleMove);
    };
  }, [view, elements, onStart, onDragChange]);
};
