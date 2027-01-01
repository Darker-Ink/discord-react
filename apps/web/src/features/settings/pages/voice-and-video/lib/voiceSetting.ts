import type { VoiceSettings } from '@discord/core';
import type { ValueSource } from '@/features/settings/lib/values';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** How this device records and plays. Spread it into the setting. */
export const voiceSetting = <Name extends keyof VoiceSettings>(name: Name): ValueSource<VoiceSettings[Name]> => ({
  useValue: () => useClientStore('voiceSettings', ({ settings }) => settings[name]),
  setValue: (value) => client.voice.setSettings({ [name]: value }),
});
