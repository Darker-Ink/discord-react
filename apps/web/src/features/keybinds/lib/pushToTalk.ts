import { applyInputProfile } from '@discord/core';
import { keybinds } from '@discord/settings';
import { playSound } from '@/features/notifications';
import { client } from '@/shared/lib/client';
import { watchPressedKeys } from './pressedKeys';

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

  return [pushToTalkKeys, ...getKeybinds('push-to-talk')];
};

/** It's for who talks without a key. */
const getMuteShortcuts = () => {
  const { inputMode } = client.stores.voiceSettings.getState().settings;

  return inputMode === 'voice-activity' ? getKeybinds('push-to-mute') : [];
};

/** Only where others hear the user while they hold the key. */
const playKeySound = (isHeld: boolean) => {
  const { channelId, selfMute, selfDeaf } = client.stores.ownVoice.getState();
  const { inputMode } = applyInputProfile(client.stores.voiceSettings.getState().settings);

  if (channelId !== null && inputMode === 'push-to-talk' && !selfMute && !selfDeaf) {
    playSound(isHeld ? 'pushToTalkStart' : 'pushToTalkStop');
  }
};

const talk = (isHeld: boolean) => {
  client.voice.setPushToTalkActive(isHeld);
  playKeySound(isHeld);
};

/** Calls `onChange` when the user starts or stops holding all keys of one of the shortcuts. */
const createHold = (getShortcuts: () => string[][], onChange: (isHeld: boolean) => void) => {
  let wasHeld = false;

  return (pressed: string[]) => {
    const isHeld = getShortcuts().some(
      (shortcut) => shortcut.length > 0 && shortcut.every((key) => pressed.includes(key)),
    );

    if (isHeld !== wasHeld) {
      wasHeld = isHeld;
      onChange(isHeld);
    }
  };
};

/**
 * Lets others hear the user only while they hold their key, or only while they don't. It only works while the app is in
 * front. Call it once.
 */
export const startPushToTalk = () => {
  const holds = [
    createHold(getTalkShortcuts, talk),
    createHold(getMuteShortcuts, client.voice.setPushToMuteActive),
  ];

  const update = (pressed: string[]) => holds.forEach((hold) => hold(pressed));

  watchPressedKeys({
    onPress: (_key, pressed) => update(pressed),
    onRelease: (key, pressed) => update(pressed.filter((other) => other !== key)),
    onClear: () => update([]),
  });
};
