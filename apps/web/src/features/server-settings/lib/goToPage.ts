import { isPageBuilt, type ServerPageKey } from './pageList';
import { openSection } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { openSafetySection } from '@/features/server-settings/pages/safety/lib/safetyView';
import { serverSettingsStore } from './serverSettingsStore';

/** For links between the pages. The ones that don't exist yet lead nowhere. */
export const goToPage = (page: ServerPageKey) => {
  if (isPageBuilt(page)) {
    serverSettingsStore.setState({ page, roleId: undefined });
    openSection('overview');
    openSafetySection('overview');
  }
};
