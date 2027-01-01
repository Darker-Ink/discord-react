import { useSyncExternalStore } from 'react';
import { watchWindows } from '@/features/popout-windows';

let isPressed = false;

const subscribe = (onChange: () => void) => {
  const update = (value: boolean) => {
    isPressed = value;
    onChange();
  };

  const onKey = (event: KeyboardEvent) => update(event.shiftKey);

  return watchWindows((view, signal) => {
    view.addEventListener('keydown', onKey, { signal });
    view.addEventListener('keyup', onKey, { signal });
    view.addEventListener('blur', () => update(false), { signal });
  });
};

/** Whether shift is held down. */
export const useShiftKey = () => useSyncExternalStore(subscribe, () => isPressed);
