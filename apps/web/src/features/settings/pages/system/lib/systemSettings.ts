import type { SystemSettings } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { ValueSource } from '@/features/settings/lib/values';

const systemStore = createStore<SystemSettings>(() => ({
  opensOnStartup: true,
  startsMinimized: false,
  minimizesToTray: true,
  usesHardwareAcceleration: true,
}));

/** They're kept outside of the page. */
export const loadSystemSettings = () => {
  void window.desktop?.system.getSettings().then((settings) => systemStore.setState(settings));
};

export const useSystemSetting = (name: keyof SystemSettings) => useStore(systemStore, (settings) => settings[name]);

export const systemSetting = (name: keyof SystemSettings): ValueSource<boolean> => ({
  useValue: () => useSystemSetting(name),

  setValue: (value) => {
    systemStore.setState({ [name]: value });
    void window.desktop?.system.changeSettings({ [name]: value });
  },
});
