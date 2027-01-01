import { getButtonName, getKeyName, isModifier } from './keyNames';

interface PressedKeysHandlers {
  onPress: (key: string, pressed: string[], event: Event) => void;
  onRelease?: (key: string, pressed: string[]) => void;

  /** The window isn't in front anymore, so nobody says when they're let go. */
  onClear?: () => void;
}

/** Follows which keys and mouse buttons are down, in the order they were pressed. Returns what stops it. */
export const watchPressedKeys = ({ onPress, onRelease, onClear }: PressedKeysHandlers) => {
  const controller = new AbortController();

  // Before anything on the page gets them.
  const options = { signal: controller.signal, capture: true };

  let pressed: string[] = [];

  const press = (key: string | null, event: Event) => {
    if (key && !pressed.includes(key)) {
      pressed.push(key);
      onPress(key, [...pressed], event);
    }
  };

  const release = (key: string | null) => {
    if (key) {
      onRelease?.(key, [...pressed]);
      pressed = pressed.filter((other) => other !== key);
    }
  };

  window.addEventListener('keydown', (event) => press(getKeyName(event), event), options);

  window.addEventListener(
    'keyup',
    (event) => {
      const key = getKeyName(event);

      release(key);

      // Macs don't say when another key is let go while Command is down.
      if (key?.endsWith('meta')) {
        pressed = pressed.filter(isModifier);
      }
    },
    options,
  );

  window.addEventListener('mousedown', (event) => press(getButtonName(event), event), options);
  window.addEventListener('mouseup', (event) => release(getButtonName(event)), options);

  window.addEventListener(
    'blur',
    () => {
      pressed = [];
      onClear?.();
    },
    options,
  );

  return () => controller.abort();
};
