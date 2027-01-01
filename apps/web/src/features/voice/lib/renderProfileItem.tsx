import type { VoiceInputProfile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem, MenuRadioItem } from 'discord-mana';
import { client } from '@/shared/lib/client';

const NAMES = {
  'voice-isolation': t.INPUT_PROFILE_VOICE_ISOLATION,
  studio: t.INPUT_PROFILE_STUDIO,
  custom: t.INPUT_PROFILE_CUSTOM,
} satisfies Record<VoiceInputProfile, unknown>;

const PROFILES = Object.keys(NAMES) as VoiceInputProfile[];

/** Chooses what's done to the user's voice. */
export const renderProfileItem = (profile: VoiceInputProfile) => (
  <MenuItem id="input-profiles" label={intl.string(t.FORM_LABEL_INPUT_PROFILE)} subtext={intl.string(NAMES[profile])}>
    {PROFILES.map((option) => (
      <MenuRadioItem
        key={option}
        id={option}
        group="input-profiles"
        label={intl.string(NAMES[option])}
        checked={option === profile}
        action={() => client.voice.setSettings({ inputProfile: option })}
      />
    ))}
  </MenuItem>
);
