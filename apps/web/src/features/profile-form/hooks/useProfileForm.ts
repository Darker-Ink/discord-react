import { ME, type Member, type Profile, type User } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { getSavedFields, type ProfileDraft, type SavedFields } from '@/features/profile-form/lib/profileFields';
import { changeProfile, type ProfileErrors } from '@/features/profile-form/lib/profileStore';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { useProfileState } from './useProfileState';

const NO_DRAFT: ProfileDraft = {};
const NO_ERRORS: ProfileErrors = {};

export interface ProfileForm {
  user: User;

  /** Null for the main profile. */
  guildId: string | null;

  member: Member | undefined;
  profile: Profile | null | undefined;
  isLoaded: boolean;
  saved: SavedFields;

  /** What the main profile has. A server's profile shows it where it has nothing of its own. */
  main: SavedFields;

  draft: ProfileDraft;
  errors: ProfileErrors;
  change: (changes: ProfileDraft) => void;
}

/** The user's own profile, or the one they have in a server, with what they changed on it. */
export const useProfileForm = (user: User, guildId: string | null): ProfileForm => {
  const place = guildId ?? ME;
  const member = useMember(guildId, user.id);
  const loaded = useClientStore('profiles', ({ profiles }) => profiles[user.id]?.[place]);
  const draft = useProfileState(({ drafts }) => drafts[place]) ?? NO_DRAFT;
  const errors = useProfileState((state) => state.errors[place]) ?? NO_ERRORS;
  const profile = loaded?.profile;
  const isOld = loaded?.loadedAt === 0;

  useEffect(() => {
    void client.users.loadProfile(user.id, guildId);
  }, [user.id, guildId, isOld]);

  return useMemo(
    () => ({
      user,
      guildId,
      member,
      profile,
      isLoaded: loaded !== undefined,
      saved: getSavedFields({ user, member, profile }, guildId),
      main: getSavedFields({ user, member, profile }, null),
      draft,
      errors,
      change: (changes) => changeProfile(guildId, changes),
    }),
    [user, guildId, member, profile, loaded, draft, errors],
  );
};
