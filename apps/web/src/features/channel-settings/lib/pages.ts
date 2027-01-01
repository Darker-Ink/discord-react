import type { LayerPage } from '@/features/settings';
import { overviewChanges } from '@/features/channel-settings/pages/overview/OverviewBar';
import { OverviewPage } from '@/features/channel-settings/pages/overview/OverviewPage';
import { overviewDraft } from '@/features/channel-settings/pages/overview/lib/overviewValues';
import type { ChannelPageKey } from './pageList';

type PageContent = Pick<LayerPage, 'Component' | 'layout' | 'unsavedChanges'>;

export const CHANNEL_PAGE_CONTENTS: Partial<Record<ChannelPageKey, PageContent>> = {
  overview: { Component: OverviewPage, unsavedChanges: overviewChanges },
};

/** Changes that weren't saved are gone when the settings are opened again. */
export const resetChannelDrafts = () => {
  overviewDraft.reset();
};
