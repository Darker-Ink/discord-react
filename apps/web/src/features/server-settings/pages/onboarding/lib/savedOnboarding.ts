import type { NewMemberWelcome, Onboarding } from '@discord/core';
import { client } from '@/shared/lib/client';

export type SavedOnboarding = Pick<Onboarding, 'enabled' | 'mode' | 'prompts' | 'default_channel_ids'>;
export type SavedGuide = Omit<NewMemberWelcome, 'guild_id'>;

/** Of a server that never used it. */
export const NO_ONBOARDING: SavedOnboarding = { enabled: false, mode: 0, prompts: [], default_channel_ids: [] };

export const NO_GUIDE: SavedGuide = {
  enabled: false,
  welcome_message: null,
  new_member_actions: [],
  resource_channels: [],
};

export const getSavedOnboarding = (guildId: string): SavedOnboarding => {
  return client.stores.onboarding.getState().onboarding[guildId]?.value ?? NO_ONBOARDING;
};

export const getSavedGuide = (guildId: string): SavedGuide => {
  return client.stores.onboarding.getState().welcomes[guildId]?.value ?? NO_GUIDE;
};
