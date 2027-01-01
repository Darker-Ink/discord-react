import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { SlashBoxIcon, Text } from 'discord-mana';
import { useEffect } from 'react';
import {
  getShared,
  loadCommandPermissions,
  useCommandPermissions,
} from '@/features/server-settings/pages/integrations/lib/commandPermissions';
import { permissionsDraft } from '@/features/server-settings/pages/integrations/lib/drafts';
import {
  hasCommandsScope,
  type AppIntegration,
} from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { CommandList } from './CommandList';
import { OverrideSections } from './OverrideSections';
import { AppSectionTitle } from './AppSectionTitle';
import styles from './CommandPermissions.module.css';

interface CommandPermissionsProps {
  guild: Guild;
  integration: AppIntegration;
}

/** Who can use the commands of an app, all at once and one by one. */
export const CommandPermissions = ({ guild, integration }: CommandPermissionsProps) => {
  const { app } = integration;
  const state = useCommandPermissions();
  const shared = getShared(state, guild.id);
  const { overrides } = permissionsDraft.useValues({ overrides: shared });
  const isLoaded = state.appId === app.id && state.shared && state.commands;

  useEffect(() => loadCommandPermissions(guild.id, app.id), [guild.id, app.id]);

  if (state.hasFailed || (!isLoaded && !hasCommandsScope(integration))) {
    return null;
  }

  return (
    <>
      <AppSectionTitle icon={SlashBoxIcon} title={intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_PERMISSIONS)} />

      <Text variant="body-sm/normal" color="text-muted">
        {intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_PERMISSIONS_DESCRIPTION)}
      </Text>

      <div className={styles.overrides}>
        <OverrideSections
          guild={guild}
          shared={shared}
          overrides={overrides}
          onChange={(next) => permissionsDraft.change({ overrides: next })}
        />
      </div>

      <CommandList guild={guild} app={app} />
    </>
  );
};
