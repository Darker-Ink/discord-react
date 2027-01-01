import type { GuildProfile, GuildProfileChanges, GuildTrait } from '@discord/core';
import { getGuildProfileRecord } from 'discord-mana';
import { createDraft } from '@/features/server-settings/lib/draft';

const TRAIT_COUNT = 5;

/** Empty ones keep their place, and aren't saved. */
export type TraitSlot = Omit<GuildTrait, 'position'>;

/** What can be changed of a profile. New images are data URIs, the others are hashes. */
export interface ProfileValues extends Pick<GuildProfile, 'name' | 'description' | 'visibility'> {
  icon: string | null;
  custom_banner: string | null;
  brand_color_primary: string | null;
  traits: TraitSlot[];
  game_application_ids: string[];
}

export const profileDraft = createDraft<ProfileValues>();

const toSlots = (traits: GuildTrait[] = []) => {
  return Array.from({ length: TRAIT_COUNT }, (_, index): TraitSlot => {
    const { position: _position, ...slot } = traits.find(({ position }) => position === index) ?? {
      label: '',
      position: 0,
    };

    return slot;
  });
};

export const toProfileValues = (profile: GuildProfile): ProfileValues => ({
  name: profile.name,
  description: profile.description ?? '',
  visibility: profile.visibility,
  icon: profile.icon_hash,
  custom_banner: profile.custom_banner_hash ?? null,
  brand_color_primary: profile.brand_color_primary || null,
  traits: toSlots(profile.traits),
  game_application_ids: profile.game_application_ids ?? [],
});

const toTraits = (slots: TraitSlot[]): GuildTrait[] => {
  return slots.flatMap((slot, position) => (slot.label ? [{ ...slot, position }] : []));
};

export const toProfileChanges = ({ traits, ...values }: ProfileValues): GuildProfileChanges => ({
  ...values,
  traits: toTraits(traits),
});

/** The card of the server with the changes that aren't saved yet. */
export const toProfileRecord = (
  profile: GuildProfile,
  { icon, custom_banner: banner, traits, ...values }: ProfileValues,
) => {
  return getGuildProfileRecord({
    ...profile,
    ...values,
    icon_hash: icon,
    custom_banner_hash: banner,
    traits: toTraits(traits),
  } as Parameters<typeof getGuildProfileRecord>[0]);
};
