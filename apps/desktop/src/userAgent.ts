import { DESKTOP_PLATFORMS, type DesktopBridge } from '@discord-react/core';
import { app } from 'electron';
import properties from 'virtual:client-properties';

/** Discord gets the user agent in the client properties too, and they have to match. */
export const setUserAgent = () => {
  const platform = DESKTOP_PLATFORMS[process.platform as DesktopBridge['platform']];

  app.userAgentFallback = properties[platform].browser_user_agent;
};
