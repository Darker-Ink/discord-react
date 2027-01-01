import { hasMembersPage, openMembers } from '@/features/members/lib/membersPage';
import { hasLayer, openLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { focusApp } from '@/shared/lib/focusApp';
import type { ServerPageKey } from './pageList';
import { serverSettingsStore } from './serverSettingsStore';
import { showPage } from './showPage';

/** Opens the settings of a server over the app. When they're open already, it only changes the page. */
export const openServerSettings = (guildId: string, page: ServerPageKey = 'profile') => {
  const guild = client.stores.guilds.getState().guilds[guildId];

  if (page === 'members' && guild && hasMembersPage(guild)) {
    openMembers(guildId);

    return;
  }

  const isOpen = hasLayer() && serverSettingsStore.getState().guildId === guildId;

  showPage(guildId, page);
  focusApp();

  if (!isOpen) {
    void openLayer(() => {
      return import('@/features/server-settings/components/window/ServerSettings').then(
        (module) => module.ServerSettings,
      );
    });
  }
};
