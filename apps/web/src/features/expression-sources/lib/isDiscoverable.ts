import { GuildFeature } from '@discord/core';

/** Anyone can join these, and see what's in them before. */
export const isDiscoverable = (guild: { features: string[] } | null | undefined) => {
  return guild?.features.includes(GuildFeature.Discoverable) ?? false;
};
