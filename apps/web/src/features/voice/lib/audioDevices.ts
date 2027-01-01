import type { VoiceSettingsState } from '@discord/core';

type Device = VoiceSettingsState['devices'][number];

/** Windows calls them "Headset (USB Audio)", with what the device is called in brackets. */
const WINDOWS_NAME = /\((.+)\)\s*$/;

/** What browsers call the devices that the system uses. */
const SYSTEM_IDS = new Set(['default', 'communications']);

const isWindows = navigator.userAgent.includes('Windows');

/** What a microphone and the speakers of the same device are both called. */
export const getDeviceName = ({ name }: Device) => (isWindows ? WINDOWS_NAME.exec(name)?.[1] : undefined) ?? name;

/** The microphones and speakers by name, and what the system uses. */
export interface AudioDevices {
  inputs: Map<string, string>;
  outputs: Map<string, string>;
  systemInput?: string;
  systemOutput?: string;
}

const mapNames = (devices: Device[]) => {
  return new Map(devices.filter(({ id }) => !SYSTEM_IDS.has(id)).map((device) => [getDeviceName(device), device.id]));
};

const findSystemName = (devices: Device[]) => devices.find(({ id }) => id === 'default')?.name;

/** Null while the browser doesn't tell the names, which is until the user allowed the microphone. */
export const readAudioDevices = (devices: Device[]): AudioDevices | null => {
  const inputs = devices.filter(({ kind }) => kind === 'input');
  const outputs = devices.filter(({ kind }) => kind === 'output');

  if ([...inputs, ...outputs].some(({ name }) => name === '')) {
    return null;
  }

  return {
    inputs: mapNames(inputs),
    outputs: mapNames(outputs),
    systemInput: findSystemName(inputs),
    systemOutput: findSystemName(outputs),
  };
};
