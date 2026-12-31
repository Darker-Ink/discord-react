import { useClientStore } from './useClientStore';

/** Whether to show ids to copy. */
export const useDeveloperMode = () => {
  return useClientStore('userSettings', ({ settings }) => settings?.appearance?.developerMode ?? false);
};
