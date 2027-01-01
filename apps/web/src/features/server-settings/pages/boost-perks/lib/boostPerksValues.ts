import type { Guild, GuildVanityUrl } from '@discord/core';
import { createDraft } from '@/shared/lib/draft';

/** What's sent together, also when only some of it changed. */
const KEYS = ['premium_progress_bar_enabled', 'banner', 'splash'] as const;

export type BoostPerksValues = Pick<Guild, (typeof KEYS)[number]>;

export const boostPerksDraft = createDraft<BoostPerksValues>();
export const vanityUrlDraft = createDraft<Pick<GuildVanityUrl, 'code'>>();

export const toBoostPerksChanges = (values: BoostPerksValues) => {
  return Object.fromEntries(KEYS.map((key) => [key, values[key]])) as BoostPerksValues;
};
