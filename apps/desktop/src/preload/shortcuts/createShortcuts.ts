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

/** Discord's module also tells when a key is let go, and takes single keys and mouse buttons. */
export const createShortcuts = (input: InputListener): DesktopShortcuts => {
  let listener: (id: string, isPressed: boolean) => void = () => {};

  let registered: number[] = [];

  /** Its own ids are numbers. They're never used again, as it may still tell about an old one. */
  let nextId = 1;

  ipcRenderer.on(SHORTCUT_CHANNELS.focus, (_event, isFocused: boolean) => input.inputSetFocused(isFocused));

  const register = ({ id, keys, isAlways }: GlobalShortcut) => {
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
      registered.forEach((id) => input.inputEventUnregister(id));
      registered = [];
      shortcuts.forEach(register);
    },

    onChange: (next) => {
      listener = next;
    },
  };
};
