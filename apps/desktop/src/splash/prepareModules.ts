import { getMissingModules, installModules } from '@desktop/nativeModules';
import { openSplash } from './index';

/** Gets what's missing of Discord's native modules, and shows how far it is. Most starts have nothing to do here. */
export const prepareModules = async () => {
  if (getMissingModules().length === 0) {
    return;
  }

  const splash = openSplash();

  await installModules(({ current, total, percent }) => {
    splash.update({ status: `Downloading update ${current} of ${total}…`, percent });
  });

  return splash;
};
