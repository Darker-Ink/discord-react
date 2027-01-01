import { runPackages } from '@desktop/downloads/runPackages';
import { getModulePackages } from '@desktop/nativeModules';
import { isStartingMinimized } from '@desktop/system';
import { BUILD, serveInstalledPage, updateAtStart } from '@desktop/updates';
import { openSplash } from '.';

/** Gets what's new, with a small window that says how far it is. Null when the app closes, because another version opens. */
export const prepareApp = async () => {
  const modules = BUILD ? [] : getModulePackages();

  // Without updates there's nothing to do on most starts.
  if (!BUILD && modules.length === 0) {
    return { close: () => undefined };
  }

  const splash = openSplash({ isHidden: isStartingMinimized() });

  if (modules.length > 0) {
    await runPackages(modules, (progress) => splash.show({ status: 'updating', progress }));
  } else if (await updateAtStart(splash)) {
    return null;
  }

  serveInstalledPage();
  splash.show({ status: 'starting' });

  return splash;
};
