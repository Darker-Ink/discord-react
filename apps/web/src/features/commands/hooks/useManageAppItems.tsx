import { getCommandSourceKey, Permissions, type CommandApplication, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { useEffect } from 'react';
import { openAppIntegration } from '@/features/server-settings';
import { loadAuthorizations, openAuthorizedApp, useAuthorizations } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

interface ManagedApp {
  /** Of the app. */
  id?: string;

  /** What else is known of it, when it isn't its own id. */
  bot?: User;

  name: string;
}

const findApp = (applications: CommandApplication[] = [], managed: ManagedApp | undefined) => {
  return (
    managed &&
    applications.find(({ id, bot_id: botId, bot }) => id === managed.id || (botId ?? bot?.id) === managed.bot?.id)
  );
};

/** Where an app is set up. Menus read their children, so this gives items, if there are any. */
export const useManageAppItems = (
  managed: ManagedApp | undefined,
  guildId: string | undefined,
  onOpen?: () => void,
) => {
  const loaded = useClientStore('commands', (state) => state.commands);
  const { can } = useGuildPermissions(guildId ?? '');
  const { authorizations, isLoaded } = useAuthorizations();
  const guildApp = guildId ? findApp(loaded[guildId]?.index?.applications, managed) : undefined;
  const ownApp = findApp(loaded[getCommandSourceKey({ type: 'user' })]?.index?.applications, managed);
  const isOwn = ownApp !== undefined;

  useEffect(() => {
    if (isOwn && !isLoaded) {
      void loadAuthorizations();
    }
    // Once for every time a menu opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwn]);

  const isAuthorized = authorizations.some(({ application }) => application.id === ownApp?.id);

  return [
    guildId && guildApp && can(Permissions.ManageGuild) && (
      <MenuItem
        key="manage-server-integration"
        id="manage-server-integration"
        label={intl.string(t.MANAGE_SERVER_INTEGRATION)}
        action={() => {
          openAppIntegration(guildId, guildApp.id);
          onOpen?.();
        }}
      />
    ),

    isAuthorized && (
      <MenuItem
        key="manage-authorized-app"
        id="manage-authorized-app"
        label={intl.string(t.MANAGE_YOUR_AUTHORIZED_APP)}
        action={() => {
          openAuthorizedApp(managed?.name ?? '');
          onOpen?.();
        }}
      />
    ),
  ].filter((item) => item !== false && item !== undefined && item !== '');
};
