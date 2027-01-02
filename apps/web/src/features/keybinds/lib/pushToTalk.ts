import { applyInputProfile, isEqual } from '@discord/core';
import { keybinds } from '@discord/settings';
import { playSound } from '@/features/notifications';
import { client } from '@/shared/lib/client';
import { setGlobalShortcuts } from './globalShortcuts';
import { watchPressedKeys } from './pressedKeys';

const getInputMode = () => applyInputProfile(client.stores.voiceSettings.getState().settings).inputMode;

/** From the list of the desktop app. The web client has none. */
const getKeybinds = (wanted: string) =>
  window.desktop
    ? keybinds
        .get('list')
        .filter(({ isEnabled, action }) => isEnabled && action === wanted)
        .map(({ shortcut }) => shortcut)
    : [];

/** The key from the voice settings, and every keybind for it. */
const getTalkShortcuts = () => {
  const { pushToTalkKeys } = client.stores.voiceSettings.getState().settings;

  return getInputMode() === 'push-to-talk'
    ? [pushToTalkKeys, ...getKeybinds('push-to-talk'), ...getKeybinds('push-to-talk-priority')]
    : [];
};

/** Makes others quieter. Who talks without a key has another one for it. */
const getPriorityShortcuts = () =>
  getKeybinds(getInputMode() === 'push-to-talk' ? 'push-to-talk-priority' : 'vad-priority');

/** It's for who talks without a key. */
const getMuteShortcuts = () => (getInputMode() === 'voice-activity' ? getKeybinds('push-to-mute') : []);

/** Only where others hear the user while they hold the key. */
const playKeySound = (isHeld: boolean) => {
  const { channelId, selfMute, selfDeaf } = client.stores.ownVoice.getState();

  if (channelId !== null && getInputMode() === 'push-to-talk' && !selfMute && !selfDeaf) {
    playSound(isHeld ? 'pushToTalkStart' : 'pushToTalkStop');
  }
};

const talk = (isHeld: boolean) => {
  client.voice.setPushToTalkActive(isHeld);
  playKeySound(isHeld);
};

/**
 * Calls `onChange` when the user starts or stops holding all keys of one of the shortcuts. The page knows which keys are
 * down while it's in front, and the system tells it about whole shortcuts at any time.
 */
const createHold = (name: string, getShortcuts: () => string[][], onChange: (isHeld: boolean) => void) => {
  const heldIds = new Set<string>();
  let wasHeld = false;
  let isHeldHere = false;
  let registered: string[][] = [];

  const update = () => {
    const isHeld = isHeldHere || heldIds.size > 0;

    if (isHeld !== wasHeld) {
      wasHeld = isHeld;
      onChange(isHeld);
    }
  };

  return {
    setPressed: (pressed: string[]) => {
      isHeldHere = getShortcuts().some(
        (shortcut) => shortcut.length > 0 && shortcut.every((key) => pressed.includes(key)),
      );

      update();
    },

    updateShortcuts: () => {
      const shortcuts = getShortcuts().filter((keys) => keys.length > 0);

      // Most changes of the voice settings are about something else.
      if (isEqual(shortcuts, registered)) {
        return;
      }

      registered = shortcuts;
      heldIds.clear();
      update();

      setGlobalShortcuts(name, {
        shortcuts: shortcuts.map((keys) => ({ id: keys.join(' '), keys })),
        isAlways: true,

        onChange: (id, isPressed) => {
          if (isPressed) {
            heldIds.add(id);
          } else {
            heldIds.delete(id);
          }

          update();
        },
      });
    },
  };
};

/**
 * Lets others hear the user only while they hold their key, or only while they don't. In a browser it only works while
 * the page is in front. Call it once.
 */
export const startPushToTalk = () => {
  const holds = [
    createHold('talk', getTalkShortcuts, talk),
    createHold('priority', getPriorityShortcuts, client.voice.setPriorityActive),
    createHold('mute', getMuteShortcuts, client.voice.setPushToMuteActive),
  ];

  const update = (pressed: string[]) => holds.forEach(({ setPressed }) => setPressed(pressed));

  if (window.desktop) {
    const updateShortcuts = () => holds.forEach((hold) => hold.updateShortcuts());

    updateShortcuts();
    keybinds.subscribe('list', updateShortcuts);
    client.stores.voiceSettings.subscribe(updateShortcuts);
  }

  watchPressedKeys({
    onPress: (_key, pressed) => update(pressed),
    onRelease: (key, pressed) => update(pressed.filter((other) => other !== key)),
    onClear: () => update([]),
  });
};
