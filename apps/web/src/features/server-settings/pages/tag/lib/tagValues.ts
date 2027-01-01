import type { GuildProfile } from '@discord/core';
import { GUILD_TAG_BADGE_ORDER, type GuildTagBadgePreset } from 'discord-mana';
import { createDraft } from '@/features/server-settings/lib/draft';

export interface TagValues {
  /** Null while the server has none. */
  tag: string | null;

  badge: GuildTagBadgePreset;

  /** Null for the badge's own colors. */
  badge_color_primary: string | null;

  badge_color_secondary: string | null;
}

export const tagDraft = createDraft<TagValues>();

const DEFAULT_BADGE = GUILD_TAG_BADGE_ORDER[0]!;

export const toTagValues = (profile: GuildProfile): TagValues => ({
  tag: profile.tag ?? null,
  badge: (profile.badge ?? DEFAULT_BADGE) as GuildTagBadgePreset,
  badge_color_primary: profile.badge_color_primary || null,
  badge_color_secondary: profile.badge_color_secondary || null,
});

/** Shown while there's no text yet. */
export const SAMPLE_TAG = 'WUMP';

export const toBadgeValue = ({ badge, badge_color_primary, badge_color_secondary }: TagValues) => ({
  preset: badge,
  primaryColor: badge_color_primary,
  secondaryColor: badge_color_secondary,
});
