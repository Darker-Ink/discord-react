import type { SafetySection } from '@/features/server-settings/pages/safety/lib/safetyView';
import { isPageBuilt, type ServerPageKey } from './pageList';
import { serverSettingsStore } from './serverSettingsStore';
import { showPage } from './showPage';

/** For links between the pages. The ones that don't exist yet lead nowhere. */
export const goToPage = (page: ServerPageKey, section?: SafetySection) => {
  if (isPageBuilt(page)) {
    showPage(serverSettingsStore.getState().guildId, page, section);
  }
};
