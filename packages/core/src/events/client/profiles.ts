import type { Profile, ProfileMetadata } from '@core/types';

/** They're without a server when the profile wasn't opened in one. */
export interface ProfileClientEvents {
  PROFILE_LOADED: { userId: string; guildId: string | null; profile: Profile };

  /** `status` is 0 when Discord couldn't be reached. */
  PROFILE_LOAD_FAILED: { userId: string; guildId: string | null; status: number };

  /** The user changed their own profile, or how it is in one server. */
  PROFILE_UPDATED: { userId: string; guildId: string | null; metadata: ProfileMetadata };
}
