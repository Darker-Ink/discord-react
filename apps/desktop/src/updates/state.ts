import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Version } from './versions';

/** What's installed. It's read by the helper too, so nothing of Electron may be in here. */
export interface UpdateState {
  /** Null before anything was downloaded. */
  current: Version | null;

  /** What to go back to, until the current one worked once. */
  previous: Version | null;

  /** The current one has shown its page. */
  isProven: boolean;

  /** How often the current one was started before it worked. */
  starts: number;

  /** The release that didn't work. It and older ones aren't installed again. */
  failedRelease: number;

  /** The version of the app around the page that didn't work. */
  failedHost: string | null;
}

const FIRST: UpdateState = {
  current: null,
  previous: null,
  isProven: true,
  starts: 0,
  failedRelease: 0,
  failedHost: null,
};

export const readState = (path: string): UpdateState => {
  try {
    return { ...FIRST, ...(JSON.parse(readFileSync(path, 'utf8')) as Partial<UpdateState>) };
  } catch {
    return FIRST;
  }
};

/** There's never half of it, even when the computer stops in between. */
export const writeState = (path: string, state: UpdateState) => {
  const unfinished = `${path}.part`;

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(unfinished, JSON.stringify(state, null, 2));
  renameSync(unfinished, path);
};

/** After an update. The one that worked last is kept. */
export const moveTo = (state: UpdateState, version: Version): UpdateState => ({
  ...state,
  current: version,
  previous: state.isProven ? state.current : state.previous,
  isProven: false,
  starts: 0,
});

/** When the current one doesn't work. */
export const moveBack = ({ current, previous }: UpdateState): UpdateState => ({
  current: previous,
  previous: null,
  isProven: true,
  starts: 0,
  failedRelease: current?.release ?? 0,
  failedHost: current && current.host !== previous?.host ? current.host : null,
});
