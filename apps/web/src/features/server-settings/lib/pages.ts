import type { LayerPage } from '@/features/settings';
import { EmojiPage } from '@/features/server-settings/pages/emoji/EmojiPage';
import { EngagementPage } from '@/features/server-settings/pages/engagement/EngagementPage';
import { engagementChanges } from '@/features/server-settings/pages/engagement/EngagementBar';
import { engagementDraft, widgetDraft } from '@/features/server-settings/pages/engagement/lib/engagementValues';
import { InvitesPage } from '@/features/server-settings/pages/invites/InvitesPage';
import { ProfilePage } from '@/features/server-settings/pages/profile/ProfilePage';
import { profileChanges } from '@/features/server-settings/pages/profile/ProfileBar';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import { SoundboardPage } from '@/features/server-settings/pages/soundboard/SoundboardPage';
import { StickersPage } from '@/features/server-settings/pages/stickers/StickersPage';
import type { ServerPageKey } from './pageList';

type PageContent = Pick<LayerPage, 'Component' | 'layout' | 'unsavedChanges'>;

/** The ones that exist so far. The others don't show. */
export const PAGE_CONTENTS: Partial<Record<ServerPageKey, PageContent>> = {
  profile: { Component: ProfilePage, layout: 'full', unsavedChanges: profileChanges },
  engagement: { Component: EngagementPage, unsavedChanges: engagementChanges },
  emoji: { Component: EmojiPage },
  stickers: { Component: StickersPage },
  soundboard: { Component: SoundboardPage },
  invites: { Component: InvitesPage },
};

/** Changes that weren't saved are gone when the settings are opened again. */
export const resetDrafts = () => {
  profileDraft.reset();
  engagementDraft.reset();
  widgetDraft.reset();
};
