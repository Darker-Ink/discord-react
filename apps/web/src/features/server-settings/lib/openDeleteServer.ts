import type { Guild } from '@discord/core';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { client } from '@/shared/lib/client';

/** Accounts without two-factor authentication type the name, so that it doesn't happen by accident. */
export const openDeleteServer = (guild: Pick<Guild, 'id' | 'name'>) => {
  const hasMfa = client.stores.currentUser.getState().user?.mfa_enabled;
  const modal = hasMfa ? serverSettingsModals.deleteServer : serverSettingsModals.deleteServerByName;

  void modal.open({ guild });
};
