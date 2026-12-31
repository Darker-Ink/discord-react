import { createLaunchProperties, DESKTOP_PLATFORMS, type ClientProperties } from '@discord-react/core';
import propertiesByPlatform from 'virtual:client-properties';
import { getBrowserProperties } from './browserProperties';

const getPlatformProperties = () => {
  if (window.desktop) {
    return propertiesByPlatform[DESKTOP_PLATFORMS[window.desktop.platform]];
  }

  return { ...propertiesByPlatform.web, ...getBrowserProperties(navigator.userAgent) };
};

const launchedProperties = {
  ...getPlatformProperties(),
  ...createLaunchProperties(),
  system_locale: navigator.language,
};

export const getClientProperties = (): ClientProperties => ({
  ...launchedProperties,
  client_app_state: document.hasFocus() ? 'focused' : 'unfocused',
});
