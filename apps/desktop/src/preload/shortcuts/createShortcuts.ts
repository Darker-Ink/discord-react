import type { DesktopShortcuts, GlobalShortcut } from '@discord/core';
import { ipcRenderer } from 'electron';
import { SHORTCUT_CHANNELS } from '@desktop/shortcuts/channels';
import { getDeviceCode, type DeviceCode } from './keyCodes';

interface InputOptions {
  /** Which window is in front. */
  focused: boolean;

  blurred: boolean;

  /** What to tell. */
  keydown: boolean;

  keyup: boolean;
}

/** The functions of `discord_utils` that hear keys and mouse buttons in all apps, without taking them away. */
export interface InputListener {
  inputEventRegister: (
    id: number,
    keys: DeviceCode[],
    onEvent: (isDown: boolean) => void,
    options: InputOptions,
  ) => void;

  inputEventUnregister: (id: number) => void;
  inputSetFocused: (isFocused: boolean) => void;
}

/**
 * Discord's module also tells when a key is let go, and takes single keys and mouse buttons. Where it doesn't work, it's
 * the `fallback`.
 */
export const createShortcuts = (getInput: () => InputListener | null, fallback: DesktopShortcuts): DesktopShortcuts => {
  let listener: (id: string, isPressed: boolean) => void = () => {};

  let registered: number[] = [];

  /** Its own ids are numbers. They're never used again, as it may still tell about an old one. */
  let nextId = 1;

  let isFocused = true;
  let hasShortcuts = false;

  ipcRenderer.on(SHORTCUT_CHANNELS.focus, (_event, isNowFocused: boolean) => {
    isFocused = isNowFocused;

    if (hasShortcuts) {
      getInput()?.inputSetFocused(isFocused);
    }
  });

  const register = (input: InputListener, { id, keys, isAlways }: GlobalShortcut) => {
    const codes = keys.map(getDeviceCode).filter((code) => code !== null);

    if (codes.length < keys.length) {
      return;
    }

    const options = { focused: isAlways, blurred: true, keydown: true, keyup: true };

    input.inputEventRegister(nextId, codes, (isDown) => listener(id, isDown), options);
    registered.push(nextId);
    nextId += 1;
  };

  return {
    set: (shortcuts) => {
      if (shortcuts.length === 0 && !hasShortcuts) {
        return;
      }

      hasShortcuts = shortcuts.length > 0;

      const input = getInput();

      if (!input) {
        fallback.set(shortcuts);

        return;
      }

      registered.forEach((id) => input.inputEventUnregister(id));
      registered = [];
      input.inputSetFocused(isFocused);
      shortcuts.forEach((shortcut) => register(input, shortcut));
    },

    onChange: (next) => {
      listener = next;
      fallback.onChange(next);
    },
  };
};
