import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';
import { readAudioDevices, type AudioDevices } from './audioDevices';
import { isIgnoredDevice } from './ignoredDevices';

/** Monitors come and go with what's connected to them. */
const MONITOR = 'DisplayPort';

const isConnected = () => client.stores.rtcConnections.getState().voice?.state === 'rtc-connected';

const findNames = (now: Map<string, string>, before: Map<string, string>) => {
  return [...now.keys()].filter((name) => !before.has(name));
};

const findNameOf = (devices: Map<string, string>, id: string | null) => {
  return [...devices].find(([, deviceId]) => deviceId === id)?.[0];
};

/** Whether the user is on the new device already, like when the system switched to it by itself. */
const isInUse = (names: string[], now: AudioDevices, before: AudioDevices) => {
  const { inputDeviceId, outputDeviceId } = client.stores.voiceSettings.getState().settings;

  return (
    (inputDeviceId === null && now.systemInput !== before.systemInput) ||
    (outputDeviceId === null && now.systemOutput !== before.systemOutput) ||
    names.includes(findNameOf(now.inputs, inputDeviceId) ?? '') ||
    names.includes(findNameOf(now.outputs, outputDeviceId) ?? '')
  );
};

const suggest = (now: AudioDevices, before: AudioDevices) => {
  const names = [...new Set([...findNames(now.inputs, before.inputs), ...findNames(now.outputs, before.outputs)])];
  const [name] = names;

  if (name === undefined || names.includes(MONITOR) || isIgnoredDevice(name) || isInUse(names, now, before)) {
    return;
  }

  void voiceModals.newDevice.open({
    name,
    inputDeviceId: now.inputs.get(name),
    outputDeviceId: now.outputs.get(name),
  });
};

/** Asks whether to switch to a headset or microphone that's connected during a call. */
export const startSuggestingDevices = () => {
  let known: AudioDevices | null = null;

  client.subscribe('VOICE_DEVICES_CHANGE', ({ devices }) => {
    const before = known;

    known = readAudioDevices(devices);

    if (known && before && isConnected()) {
      suggest(known, before);
    }
  });

  client.stores.rtcConnections.subscribe(({ voice }, { voice: old }) => {
    if (voice?.state === 'rtc-connected' && old?.state !== 'rtc-connected') {
      void client.voice.loadDevices();
    }
  });
};
