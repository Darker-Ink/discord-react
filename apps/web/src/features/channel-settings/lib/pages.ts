import type { LayerPage } from '@/features/settings';
import {
  channelIntegrationsChanges,
  ChannelIntegrationsPage,
} from '@/features/channel-settings/pages/integrations/ChannelIntegrationsPage';
import { ChannelInvitesPage } from '@/features/channel-settings/pages/invites/ChannelInvitesPage';
import { overviewChanges } from '@/features/channel-settings/pages/overview/OverviewBar';
import { OverviewPage } from '@/features/channel-settings/pages/overview/OverviewPage';
import { overviewDraft } from '@/features/channel-settings/pages/overview/lib/overviewValues';
import { resetPermissions } from '@/features/channel-settings/pages/permissions/lib/overwritesDraft';
import { permissionsChanges } from '@/features/channel-settings/pages/permissions/PermissionsBar';
import { PermissionsPage } from '@/features/channel-settings/pages/permissions/PermissionsPage';
import { resetIntegrations } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import type { ChannelPageKey } from './pageList';

type PageContent = Pick<LayerPage, 'Component' | 'layout' | 'unsavedChanges'>;

export const CHANNEL_PAGE_CONTENTS: Record<ChannelPageKey, PageContent> = {
  overview: { Component: OverviewPage, unsavedChanges: overviewChanges },
  permissions: { Component: PermissionsPage, unsavedChanges: permissionsChanges },
  invites: { Component: ChannelInvitesPage },
  integrations: { Component: ChannelIntegrationsPage, unsavedChanges: channelIntegrationsChanges },
};

/** Changes that weren't saved are gone when the settings are opened again. */
export const resetChannelDrafts = () => {
  overviewDraft.reset();
  resetPermissions();
  resetIntegrations();
};
