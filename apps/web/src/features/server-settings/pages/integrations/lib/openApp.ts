import { serverSettingsStore } from '@/features/server-settings/lib/serverSettingsStore';
import { openSection } from './integrationsView';

/** For links from other pages. */
export const openApp = (appId: string) => {
  openSection('app', appId);
  serverSettingsStore.setState({ page: 'integrations' });
};
