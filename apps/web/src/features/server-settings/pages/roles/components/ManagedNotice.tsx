import { Permissions, type Guild, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, InlineNotice } from 'discord-mana';
import { useEffect } from 'react';
import { openApp } from '@/features/server-settings/pages/integrations/lib/openApp';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

/** The app that made the role. */
const useRoleApp = (guildId: string, { tags }: Role) => {
  const canLoad = useGuildPermissions(guildId).can(Permissions.ManageGuild);
  const integrations = useClientStore('serverLists', (state) => state.integrations[guildId]?.value);
  const isLoaded = integrations !== undefined;

  useEffect(() => {
    if (canLoad && !isLoaded) {
      void client.serverLists.loadIntegrations(guildId);
    }
  }, [canLoad, isLoaded, guildId]);

  const integration = integrations?.find(({ id, application }) => {
    return tags?.bot_id ? application?.bot?.id === tags.bot_id : id === tags?.integration_id;
  });

  return integration?.application && { id: integration.application.id, name: integration.name };
};

const getText = ({ tags }: Role) => {
  // Discord sends null for these two when they're true.
  if (tags?.premium_subscriber !== undefined) {
    return intl.string(t.MANAGED_ROLE_PREMIUM_SUBSCRIBER_EXPLANATION);
  }

  return intl.string(
    tags?.guild_connections === undefined ? t.MANAGED_ROLE_EXPLAINATION : t.MANAGED_ROLE_GUILD_CONNECTIONS_EXPLANATION,
  );
};

/** Says why people can't get a role by hand. */
export const ManagedNotice = ({ guild, role }: { guild: Guild; role: Role }) => {
  const app = useRoleApp(guild.id, role);

  const message = app
    ? intl.format(t.MANAGED_ROLE_INTEGRATION_LINKED_EXPLANATION, {
        name: app.name,

        integrationNameHook: (text, key) => (
          <Anchor key={key} onClick={() => openApp(app.id)}>
            {text}
          </Anchor>
        ),
      })
    : getText(role);

  return <InlineNotice type="info" role="none" message={message} />;
};
