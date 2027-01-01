import { keybinds } from '@discord/settings';
import { client } from '@/shared/lib/client';
import { watchPressedKeys } from './pressedKeys';

/** The key from the voice settings, and in the desktop app every keybind for it. */
const getShortcuts = () => {
  const { pushToTalkKeys } = client.stores.voiceSettings.getState().settings;

  const others = window.desktop
    ? keybinds
        .get('list')
        .filter(({ isEnabled, action }) => isEnabled && action === 'push-to-talk')
        .map(({ shortcut }) => shortcut)
    : [];

  return [pushToTalkKeys, ...others].filter((shortcut) => shortcut.length > 0);
};

/** Lets others hear the user while they hold their key. It only works while the app is in front. Call it once. */
export const startPushToTalk = () => {
  let isActive = false;

  const update = (pressed: string[]) => {
    const isHeld = getShortcuts().some((shortcut) => shortcut.every((key) => pressed.includes(key)));

    if (isHeld !== isActive) {
      isActive = isHeld;
      client.voice.setPushToTalkActive(isHeld);
    }
  };

  watchPressedKeys({
    onPress: (_key, pressed) => update(pressed),
    onRelease: (key, pressed) => update(pressed.filter((other) => other !== key)),
    onClear: () => update([]),
  });
};
