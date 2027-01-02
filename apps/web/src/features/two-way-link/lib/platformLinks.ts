import { crunchyrollLink } from './crunchyroll';
import { playstationLink } from './playstation';
import type { PlatformLink, TwoWayPlatform } from './types';
import { xboxLink } from './xbox';

export const platformLinks: Record<TwoWayPlatform, PlatformLink> = {
  crunchyroll: crunchyrollLink,
  playstation: playstationLink,
  xbox: xboxLink,
};
