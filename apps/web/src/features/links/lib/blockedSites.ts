import { client } from '@/shared/lib/client';
import { sha256 } from '@/shared/lib/sha256';

/** Of websites that are known for scams. Discord only hands out their hashes. */
let hashes = new Set<string>();

const load = async () => {
  const response = await fetch(`${client.endpoints.cdn}/bad-domains/updated_hashes.json`);

  if (response.ok) {
    hashes = new Set<string>(await response.json());
  }
};

/** Without the list, links open as if it was empty. */
export const startBlockedSites = () => {
  client.subscribe('READY', () => {
    if (hashes.size === 0) {
      load().catch(() => undefined);
    }
  });
};

/** The website itself or one that it's a part of, so `login.example.com` is blocked with `example.com`. */
export const isBlockedSite = (link: string) => {
  if (hashes.size === 0) {
    return false;
  }

  const parts = new URL(link).hostname.split('.');

  return parts.some((_, index) => hashes.has(sha256(parts.slice(index).join('.'))));
};
