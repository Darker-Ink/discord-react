import { useSyncExternalStore } from 'react';

let isPressed = false;

const subscribe = (onChange: () => void) => {
  const update = (value: boolean) => {
    if (value !== isPressed) {
      isPressed = value;
    }

    onChange();
  };

  const onKey = (event: KeyboardEvent) => update(event.shiftKey);
  const onBlur = () => update(false);

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  window.addEventListener('blur', onBlur);

  return () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    window.removeEventListener('blur', onBlur);
  };
};

/** Whether shift is held down. */
export const useShiftKey = () => useSyncExternalStore(subscribe, () => isPressed);
