import type { GuildProfile } from '@discord/core';
import type { ProfileValues } from './profileValues';

export interface ProfileSectionProps {
  profile: GuildProfile;
  values: ProfileValues;

  /** The user can look at the settings, but not change them. */
  disabled: boolean;
}
