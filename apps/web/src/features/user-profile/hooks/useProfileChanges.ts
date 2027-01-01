import { canSaveWidgets, getSaveableWidgets, hasWidgetChanges, MaxLength } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { useHasProfileChanges } from '@/features/profile-form/hooks/useHasProfileChanges';
import { useProfileState } from '@/features/profile-form/hooks/useProfileState';
import { discardProfileChanges } from '@/features/profile-form/lib/profileStore';
import { saveProfile } from '@/features/profile-form/lib/saveProfile';
import { showProfileNotice } from '@/features/user-profile/lib/profileNotice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const saving = createStore(() => ({ isSaving: false }));

const succeeds = async (request: Promise<unknown>) => {
  try {
    return (await request) !== false;
  } catch {
    return false;
  }
};

const save = async (guildId: string | null) => {
  saving.setState({ isSaving: true });

  // One of them can fail on its own. What failed stays, and the other one is saved.
  const hasSavedBadges = await succeeds(client.badges.save());
  const hasSavedProfile = await succeeds(saveProfile(guildId, { isQuiet: true }));
  const hasSavedWidgets = await succeeds(client.profileWidgets.save());

  saving.setState({ isSaving: false });

  if (!hasSavedBadges || !hasSavedProfile || !hasSavedWidgets) {
    showProfileNotice('saveFailed');
  }
};

const discard = () => {
  discardProfileChanges();
  client.badges.discard();
  client.profileWidgets.discard();
};

export const useWidgetChanges = () => {
  return useClientStore('profileWidgets', ({ draft, saved }) => ({
    hasChanges: draft !== null && hasWidgetChanges(saved ?? [], draft),
    canSave: draft === null || canSaveWidgets(getSaveableWidgets(draft)),
  }));
};

/** What the user changed on their own profile and hasn't saved yet. With a server it's the profile there. */
export const useProfileChanges = (guildId: string | null) => {
  const hasBadgeChanges = useClientStore('badges', ({ draft }) => draft !== null);
  const hasProfileChanges = useHasProfileChanges();
  const widgets = useWidgetChanges();

  const isBioTooLong = useProfileState(({ drafts }) => {
    return Object.values(drafts).some(({ bio }) => bio && bio.length > MaxLength.AboutMe);
  });

  const isSaving = useStore(saving, (state) => state.isSaving);

  return {
    hasChanges: hasBadgeChanges || hasProfileChanges || widgets.hasChanges,
    canSave: widgets.canSave && !isBioTooLong,
    isSaving,
    save: () => save(guildId),
    discard,
  };
};
