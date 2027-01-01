import { useState, type DragEvent, type HTMLAttributes, type KeyboardEvent, type RefObject } from 'react';

interface Drag {
  from: number;

  /** Where it goes when it's dropped now. Null when it isn't over any item. */
  to: number | null;

  isKeyboard: boolean;
}

interface SortableOptions {
  count: number;
  onMove: (from: number, to: number) => void;
}

const STEPS: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
const DROP_KEYS = ['Enter', ' '];

const isPickUp = ({ key, ctrlKey, metaKey }: KeyboardEvent) => key.toLowerCase() === 'd' && (ctrlKey || metaKey);

/**
 * Lets the user put items in another order, with the mouse, or with Ctrl+D on a handle and then the arrow keys. It only
 * says where things are: `SortableItem` and `SortableHandle` draw it.
 */
export const useSortable = ({ count, onMove }: SortableOptions) => {
  const [drag, setDrag] = useState<Drag | null>(null);
  const [handles] = useState(() => new Map<number, HTMLElement>());

  const cancel = () => setDrag(null);

  const dropAt = (to: number | null) => {
    if (drag && to !== null && to !== drag.from) {
      onMove(drag.from, to);
    }

    if (drag?.isKeyboard) {
      const focused = to ?? drag.from;

      requestAnimationFrame(() => handles.get(focused)?.focus());
    }

    cancel();
  };

  const dropOn = (to: number | null) => (event: DragEvent) => {
    if (drag) {
      event.preventDefault();
      event.stopPropagation();
      dropAt(to);
    }
  };

  const dragOver = (to: number | null) => (event: DragEvent) => {
    if (drag) {
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = 'move';
      setDrag((current) => (current && current.to !== to ? { ...current, to } : current));
    }
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent) => {
    const step = STEPS[event.key];

    if (!drag) {
      if (isPickUp(event)) {
        event.preventDefault();
        setDrag({ from: index, to: index, isKeyboard: true });
      }

      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (step) {
      setDrag({ ...drag, to: Math.min(Math.max((drag.to ?? index) + step, 0), count - 1) });
    } else if (event.key === 'Escape') {
      cancel();
    } else if (isPickUp(event) || DROP_KEYS.includes(event.key)) {
      dropAt(drag.to);
    }
  };

  return {
    isDragging: drag !== null && !drag.isKeyboard,

    getState: (index: number) => ({
      isDragged: drag?.from === index,
      isDropBefore: drag?.to === index && index < drag.from,
      isDropAfter: drag?.to === index && index > drag.from,
    }),

    /** For what the mouse drags an item by. `picture` is what follows the mouse, when that isn't the same thing. */
    getSourceProps: (index: number, picture?: RefObject<HTMLElement | null>): HTMLAttributes<HTMLElement> => ({
      draggable: true,

      onDragStart: (event) => {
        event.stopPropagation();
        event.dataTransfer.effectAllowed = 'move';

        if (picture?.current) {
          event.dataTransfer.setDragImage(picture.current, 0, 0);
        }

        // The browser takes its picture of the item after this.
        setTimeout(() => setDrag({ from: index, to: null, isKeyboard: false }));
      },

      onDragEnd: cancel,
    }),

    /** For where an item can be dropped. */
    getTargetProps: (index: number): HTMLAttributes<HTMLElement> => ({
      onDragOver: dragOver(index),
      onDrop: dropOn(index),
    }),

    getHandleProps: (index: number) => ({
      ref: (element: HTMLElement | null) => {
        if (element) {
          handles.set(index, element);
        } else {
          handles.delete(index);
        }
      },

      onKeyDown: handleKeyDown(index),
      onBlur: () => drag?.isKeyboard && cancel(),
    }),

    /** For the space around the items. What's dropped there goes to the end. */
    listProps: { onDragOver: dragOver(null), onDrop: dropOn(count - 1) } satisfies HTMLAttributes<HTMLElement>,
  };
};

export type Sortable = ReturnType<typeof useSortable>;
