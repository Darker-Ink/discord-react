import type { Guild } from '@discord/core';
import type { EngagementValues } from './engagementValues';

export interface EngagementSectionProps {
  guild: Guild;
  values: EngagementValues;

  /** The user can look at the settings, but not change them. */
  disabled: boolean;
}
