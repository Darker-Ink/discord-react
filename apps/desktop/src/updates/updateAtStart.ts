import { existsSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { runPackages } from '@desktop/downloads/runPackages';
import { getModulePackages } from '@desktop/nativeModules';
import { BUNDLED_WEB_PART } from '@desktop/protocol';
import type { Splash } from '@desktop/splash';
import { BUILD } from './build';
import { findUpdate } from './findUpdate';
import { getState, activate } from './installed';
import { getUpdatePackages } from './packages';
import { restartInto } from './restart';
import { hasWebPart } from './webPart';

/** In milliseconds. Without an answer by then, the app starts with what it has. */
const LONGEST_WAIT = 5000;

/** In seconds, one for each time it fails. The last one is for all after that. */
const RETRY_DELAYS = [2, 3, 3, 4, 5, 7, 10, 12, 15];

const canStart = () => {
  const { current } = getState();

  return (current !== null && hasWebPart(current.release)) || existsSync(BUNDLED_WEB_PART);
};

/** Discord's app waits for as long as it takes, so it never opens without a connection. Ours only does the first time. */
const findInTime = async () => {
  const update = findUpdate(getState());

  return canStart() ? Promise.race([update, wait(LONGEST_WAIT, null)]) : update;
};

/** Returns whether the app has to close, because another version opens. */
const installUpdate = async (splash: Splash) => {
  const update = await findInTime();

  if (!update && !canStart()) {
    throw new Error('Nothing is released for this computer yet');
  }

  const packages = update ? await getUpdatePackages(update.manifest, update.version) : [];
  const isOtherHost = update !== null && update.version.host !== BUILD!.version;

  // The next version can have other modules.
  if (!isOtherHost) {
    packages.push(...getModulePackages());
  }

  if (packages.length > 0) {
    await runPackages(packages, (progress) => splash.show({ status: 'updating', progress }));
  }

  if (update) {
    activate(update.version);
  }

  if (isOtherHost) {
    restartInto(update.version.host, false);
  }

  return isOtherHost;
};

/** Gets what's new before the app opens. Returns whether the app has to close, because another version opens. */
export const updateAtStart = async (splash: Splash) => {
  for (let attempt = 0; ; attempt += 1) {
    splash.show({ status: 'checking' });

    try {
      return await installUpdate(splash);
    } catch (error) {
      console.error("Can't update", error);
    }

    if (canStart()) {
      return false;
    }

    const delay = RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]!;

    for (let seconds = delay; seconds > 0; seconds -= 1) {
      splash.show({ status: 'failed', seconds });
      await wait(1000);
    }
  }
};
