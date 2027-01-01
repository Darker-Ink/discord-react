import { openSection } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { openServerSettings } from './openServerSettings';

/** Opens what a server lets an app do. */
export const openAppIntegration = (guildId: string, applicationId: string) => {
  openServerSettings(guildId, 'integrations');
  openSection('app', applicationId);
};
