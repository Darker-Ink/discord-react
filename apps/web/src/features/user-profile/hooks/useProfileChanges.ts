import { canSaveWidgets, getSaveableWidgets, hasWidgetChanges } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { showProfileNotice } from '@/features/user-profile/lib/profileNotice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const saving = createStore(() => ({ isSaving: false }));

const save = async () => {
  saving.setState({ isSaving: true });

  // One of them can fail on its own. What failed stays, and the other one is saved.
  const results = await Promise.allSettled([client.badges.save(), client.profileWidgets.save()]);

  saving.setState({ isSaving: false });

  if (results.some(({ status }) => status === 'rejected')) {
    showProfileNotice('saveFailed');
  }
};

const discard = () => {
  client.badges.discard();
  client.profileWidgets.discard();
};

export const useWidgetChanges = () => {
  return useClientStore('profileWidgets', ({ draft, saved }) => ({
    hasChanges: draft !== null && hasWidgetChanges(saved ?? [], draft),
    canSave: draft === null || canSaveWidgets(getSaveableWidgets(draft)),
  }));
};

/** What the user changed on their own profile and hasn't saved yet: badges and widgets. */
export const useProfileChanges = () => {
  const hasBadgeChanges = useClientStore('badges', ({ draft }) => draft !== null);
  const widgets = useWidgetChanges();
  const isSaving = useStore(saving, (state) => state.isSaving);

  return {
    hasChanges: hasBadgeChanges || widgets.hasChanges,
    canSave: widgets.canSave,
    isSaving,
    save,
    discard,
  };
};
