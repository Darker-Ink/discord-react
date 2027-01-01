import { PUBLIC_KEY } from './publicKey';
import type { Manifest, SignedManifest, System } from './types';

const ALGORITHM = 'Ed25519';

interface Expected {
  channel: string;
  system: System;

  /** Of what's installed. */
  release: number;

  /** Only for trying out. */
  publicKey?: string | null;
}

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0));

const isSigned = async ({ manifest, signature }: SignedManifest, publicKey: string) => {
  const key = await crypto.subtle.importKey('spki', fromBase64(publicKey), ALGORITHM, false, ['verify']);

  return crypto.subtle.verify(ALGORITHM, key, fromBase64(signature), new TextEncoder().encode(manifest));
};

/**
 * Checks that an update is from us and for this app. Throws when it isn't, and nothing of it may be used then.
 *
 * Null when it's the release that's installed, or an older one.
 */
export const readManifest = async (
  text: string,
  { channel, system, release, publicKey = PUBLIC_KEY }: Expected,
): Promise<Manifest | null> => {
  const signed = JSON.parse(text) as SignedManifest;

  if (!publicKey) {
    throw new Error("There's no key to check updates with");
  }

  if (!(await isSigned(signed, publicKey))) {
    throw new Error("The update isn't signed by us");
  }

  const manifest = JSON.parse(signed.manifest) as Manifest;

  if (manifest.format !== 1 || manifest.channel !== channel || manifest.system !== system) {
    throw new Error(`The update is for ${manifest.channel} on ${manifest.system}`);
  }

  return manifest.release > release ? manifest : null;
};
