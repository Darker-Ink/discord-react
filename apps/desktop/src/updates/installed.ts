import { BUILD } from './build';
import { getStateFile, hasHost } from './folders';
import { restartInto } from './restart';
import { moveBack, moveTo, readState, writeState, type UpdateState } from './state';
import { isNewer, type Version } from './versions';
import { hasWebPart, serveWebPart } from './webPart';

/** After this many starts without a page, something is wrong with it. */
const MOST_STARTS = 2;

let state: UpdateState | undefined;

export const getState = () => (state ??= readState(getStateFile()));

const setState = (next: UpdateState) => {
  state = next;
  writeState(getStateFile(), next);
};

/** What's downloaded is used from the next load of the page, or after a restart when the app around it is another. */
export const activate = (version: Version) => setState(moveTo(getState(), version));

/** The page is there, so the version that was before isn't needed anymore. Returns false when that was known. */
export const markProven = () => {
  const isNew = !getState().isProven;

  if (isNew) {
    setState({ ...getState(), previous: null, isProven: true, starts: 0 });
  }

  return isNew;
};

/** Goes back to the version that worked last. Returns false when there's none. */
export const goBack = () => {
  const { previous, isProven } = getState();

  if (isProven || !previous) {
    return false;
  }

  console.error(`Version ${getState().current?.name} doesn't work, so it's ${previous.name} again`);
  setState(moveBack(getState()));

  return true;
};

/** Someone can install the app again, or move it somewhere else. Then that's the one. */
const keepRunningHost = () => {
  const { current } = getState();

  if (current && current.host !== BUILD!.version) {
    setState({ ...getState(), current: { ...current, host: BUILD!.version } });
  }
};

/**
 * Opens the version that should run when it isn't this one, which is always the one that was installed first. Returns
 * whether this one has to close. Call this before anything else.
 */
export const openRightVersion = () => {
  if (!BUILD) {
    return false;
  }

  const isBack = getState().starts >= MOST_STARTS && goBack();
  const { current, isProven, starts, failedHost } = getState();
  const isOther = current && current.host !== BUILD.version && hasHost(current.host);

  // A Mac's app is always the right one, as it's replaced where it is.
  const isNewerElsewhere = isOther && process.platform !== 'darwin' && isNewer(current.host, BUILD.version);

  // Windows opens the newest one that's there.
  const isFailed = BUILD.version === failedHost;

  if (isOther && (isBack || isNewerElsewhere || isFailed)) {
    restartInto(current.host, isProven);

    return true;
  }

  keepRunningHost();

  if (!isProven) {
    setState({ ...getState(), starts: starts + 1 });
  }

  return false;
};

/** Takes the page from what was downloaded, when all of it is there. */
export const serveInstalledPage = () => {
  const { current } = getState();

  if (current && hasWebPart(current.release)) {
    serveWebPart(current.release);
  }
};
