import type { VoiceDevice } from '@discord/core';
import type { ModuleDevice, VoiceModule } from './module';

const DEFAULT = { id: 'default', name: 'Default' };

/** The usual device has its own entry in the list, which Windows leaves out. */
const toDevices = (kind: VoiceDevice['kind'], devices: ModuleDevice[]) => {
  const list = devices.map(({ guid, name }): VoiceDevice => {
    return name.startsWith('default')
      ? { id: DEFAULT.id, kind, name: name.replace('default', DEFAULT.name) }
      : { id: guid || name, kind, name };
  });

  const isMissing = process.platform === 'win32' && kind !== 'camera' && !list.some(({ id }) => id === DEFAULT.id);

  return isMissing ? [{ ...DEFAULT, kind }, ...list] : list;
};

/** Every microphone, speaker and camera. */
export const listDevices = async (voice: VoiceModule) => {
  const lists = await Promise.all([
    new Promise<VoiceDevice[]>((resolve) => voice.getInputDevices((found) => resolve(toDevices('input', found)))),
    new Promise<VoiceDevice[]>((resolve) => voice.getOutputDevices((found) => resolve(toDevices('output', found)))),
    new Promise<VoiceDevice[]>((resolve) => voice.getVideoInputDevices((found) => resolve(toDevices('camera', found)))),
  ]);

  return lists.flat();
};
