import type { VoiceSettings, VoiceSettingsState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

type Device = VoiceSettingsState['devices'][number];

export type DeviceKind = Device['kind'];

/** What browsers call the device that the system uses. */
const DEFAULT_ID = 'default';

const NO_DEVICES = { input: t.NO_INPUT_DEVICES, output: t.NO_OUTPUT_DEVICES, camera: t.NO_VIDEO_DEVICES };

const SETTINGS = {
  input: 'inputDeviceId',
  output: 'outputDeviceId',
  camera: 'cameraDeviceId',
} satisfies Record<DeviceKind, keyof VoiceSettings>;

const DEFAULT_NAMES = {
  win32: t.DEFAULT_DEVICE_WINDOWS,
  darwin: t.AUDIO_MACOS_DEFAULT,
  linux: t.DEFAULT_DEVICE_SYSTEM,
  web: t.DEFAULT_DEVICE_SYSTEM,
};

export interface DeviceOption {
  id: string;
  name: string;

  /** The device behind the system's usual one. */
  detail?: string;

  isDisabled?: boolean;
}

/** Browsers call it "Default - Microphone (USB)". */
const toOption = ({ id, name }: Device): DeviceOption => {
  return id === DEFAULT_ID && name.startsWith('Default')
    ? {
        id,
        name: intl.string(DEFAULT_NAMES[window.desktop?.platform ?? 'web']),
        detail: name.replace(/^Default(?: - )?/, '') || undefined,
      }
    : { id, name };
};

/** The devices of one kind, and the one that's used. They're looked for when this is shown. */
export const useDevices = (kind: DeviceKind) => {
  const devices = useClientStore('voiceSettings', (state) => state.devices.filter((device) => device.kind === kind));
  const selectedId = useClientStore('voiceSettings', ({ settings }) => settings[SETTINGS[kind]]);

  useEffect(() => {
    void client.voice.loadDevices();
  }, []);

  const known = devices.filter(({ name }) => name !== '').map(toOption);

  // Without permission, browsers only tell that there are some. Using one asks for it.
  const hasUnknown = known.length === 0 && devices.length > 0;

  const usual: DeviceOption = hasUnknown
    ? { id: DEFAULT_ID, name: intl.string(t.DEFAULT) }
    : { id: DEFAULT_ID, name: intl.string(NO_DEVICES[kind]), isDisabled: true };

  const options = known.length > 0 ? known : [usual];

  return {
    options,
    selected: options.find(({ id }) => id === selectedId) ?? options[0],

    /** The one that the user chose isn't there, so another one is used. */
    isReplacement: known.length > 0 && selectedId !== null && !known.some(({ id }) => id === selectedId),

    select: (id: string) => client.voice.setSettings({ [SETTINGS[kind]]: id === DEFAULT_ID ? null : id }),
  };
};
