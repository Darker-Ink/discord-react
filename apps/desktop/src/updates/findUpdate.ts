import { readManifest, type Manifest, type System } from '@discord/updates';
import { net } from 'electron';
import { BUILD } from './build';
import { canReplaceHost } from './folders';
import type { UpdateState } from './state';
import { isNewer, type Version } from './versions';
import { hasWebPart } from './webPart';

/** In milliseconds. */
const LONGEST_CHECK = 15_000;

const SYSTEM = `${process.platform}-${process.arch}` as System;

export interface Update {
  manifest: Manifest;
  version: Version;
}

/** When something of it is missing, the same release may come again, and even one that failed is better than none. */
const getInstalledRelease = ({ current, failedRelease }: UpdateState) => {
  return current && hasWebPart(current.release) ? Math.max(current.release, failedRelease) : 0;
};

/** The app around the web part is never replaced with an older one. */
const chooseHost = (version: string) => {
  return canReplaceHost() && isNewer(version, BUILD!.version) ? version : BUILD!.version;
};

/** Null when there's nothing newer. Throws without a connection, and when the update isn't from us. */
export const findUpdate = async (state: UpdateState): Promise<Update | null> => {
  const { address, channel, publicKey } = BUILD!;

  const response = await net.fetch(`${address}/${channel}/${SYSTEM}.json`, {
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(LONGEST_CHECK),
  });

  // Nothing is released for this system.
  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`The server for updates said ${response.status}`);
  }

  const release = getInstalledRelease(state);
  const manifest = await readManifest(await response.text(), { channel, system: SYSTEM, release, publicKey });

  return (
    manifest && {
      manifest,
      version: { release: manifest.release, name: manifest.version, host: chooseHost(manifest.host.version) },
    }
  );
};
