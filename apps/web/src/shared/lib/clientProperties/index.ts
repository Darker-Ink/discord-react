import { createLaunchProperties, DESKTOP_PLATFORMS, type ClientProperties } from '@discord/core/start';
import propertiesByPlatform from 'virtual:client-properties';
import { getBrowserProperties } from './browserProperties';

const getPlatformProperties = () => {
  if (window.desktop) {
    return propertiesByPlatform[DESKTOP_PLATFORMS[window.desktop.platform]];
  }

  return { ...propertiesByPlatform.web, ...getBrowserProperties(navigator.userAgent) };
};

/** The gateway got them already when it was faster than the app. */
export const launch = window.start?.launch ?? createLaunchProperties();

const launchedProperties = {
  ...getPlatformProperties(),
  ...launch,
  system_locale: navigator.language,
};

/** The version of Discord's own client that this one says it is. */
export const clientVersion = {
  channel: launchedProperties.release_channel,
  build: launchedProperties.client_build_number,
};

export const getClientProperties = (): ClientProperties => ({
  ...launchedProperties,
  client_app_state: document.hasFocus() ? 'focused' : 'unfocused',
});
