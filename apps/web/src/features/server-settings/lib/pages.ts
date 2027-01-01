import type { LayerPage } from '@/features/settings';
import { ProfilePage } from '@/features/server-settings/pages/profile/ProfilePage';
import { profileChanges } from '@/features/server-settings/pages/profile/ProfileBar';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ServerPageKey } from './pageList';

type PageContent = Pick<LayerPage, 'Component' | 'layout' | 'unsavedChanges'>;

/** The ones that exist so far. The others don't show. */
export const PAGE_CONTENTS: Partial<Record<ServerPageKey, PageContent>> = {
  profile: { Component: ProfilePage, layout: 'full', unsavedChanges: profileChanges },
};

/** Changes that weren't saved are gone when the settings are opened again. */
export const resetDrafts = () => {
  profileDraft.reset();
};
