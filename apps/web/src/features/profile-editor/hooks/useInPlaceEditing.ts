import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

/** Popouts of the field, like emoji, aren't in it, but pressing something in them isn't leaving it. */
const isInside = (target: EventTarget | null, container: HTMLElement | null) => {
  if (!(target instanceof Element) || container?.contains(target)) {
    return true;
  }

  const popoutId = container?.querySelector('[aria-expanded="true"][aria-controls]')?.getAttribute('aria-controls');

  return Boolean(popoutId && target.closest(`#${CSS.escape(popoutId)}`));
};

interface InPlaceEditingOptions {
  value: string;
  onCommit: (value: string) => void;
}

/** Text that turns into a field when it's pressed. Enter and leaving it keep the change, and Escape takes it back. */
export const useInPlaceEditing = ({ value, onCommit }: InPlaceEditingOptions) => {
  const [edited, setEdited] = useState<string>();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const isEditing = edited !== undefined;

  const stop = (isKept: boolean) => {
    if (isKept && edited !== undefined && edited !== value) {
      onCommit(edited);
    }

    setEdited(undefined);
  };

  const stopRef = useRef(stop);

  useEffect(() => {
    stopRef.current = stop;
  });

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    const leave = ({ target }: MouseEvent) => {
      if (!isInside(target, containerRef.current)) {
        stopRef.current(true);
      }
    };

    containerRef.current?.scrollIntoView({ block: 'nearest' });
    document.addEventListener('mousedown', leave);

    return () => document.removeEventListener('mousedown', leave);
  }, [isEditing]);

  const stopWithKey = (isKept: boolean) => {
    stop(isKept);
    requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
  };

  return {
    isEditing,
    text: edited ?? value,
    setText: setEdited,
    start: () => setEdited(value),
    commit: () => stopWithKey(true),
    containerRef,
    buttonRef,

    onKeyDown: (event: KeyboardEvent) => {
      if (isEditing && event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        event.stopPropagation();
        stopWithKey(false);
      }
    },
  };
};
