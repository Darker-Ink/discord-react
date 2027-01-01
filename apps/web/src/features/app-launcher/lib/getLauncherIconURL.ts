import builtInIcon from '@/features/app-launcher/assets/built-in-app.svg';
import { getAppIconURL } from '@/shared/lib/cdn';
import { isBuiltIn } from './builtInApp';
import type { LauncherApp } from './types';

/** Here apps have their own icon, not the picture of their bot. */
export const getLauncherIconURL = (app: LauncherApp, size: number) => {
  return isBuiltIn(app) ? builtInIcon : getAppIconURL(app, size);
};
