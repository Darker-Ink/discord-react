import { getSortedRoles, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { UserFlags } from 'discord-api-types/v10';
import { BotTag, Card, Divider, Field, RolePill, Text } from 'discord-mana';
import { useEffect } from 'react';
import { usePermissionNames } from '@/features/server-settings/pages/integrations/hooks/usePermissionNames';
import type { IntegrationApp } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { useMember } from '@/shared/hooks/useEntities';
import { getAppIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import { PermissionList } from './PermissionList';
import styles from './BotCard.module.css';

interface BotCardProps {
  guild: Guild;
  app: IntegrationApp;
}

/** The roles of an app's bot, and what they let it do. */
export const BotCard = ({ guild, app }: BotCardProps) => {
  const bot = app.bot!;
  const member = useMember(guild.id, bot.id);
  const roles = getSortedRoles(guild).filter(({ id }) => member?.roles.includes(id));
  const everyone = BigInt(guild.roles[guild.id]?.permissions ?? 0);

  const { granted, denied } = usePermissionNames(
    guild,
    roles.reduce((all, { permissions }) => all | BigInt(permissions), everyone),
  );

  useEffect(() => void client.members.request(guild.id, [bot.id]), [guild.id, bot.id]);

  return (
    <Card className={styles.card}>
      <div className={styles.bot}>
        <img src={getAppIconURL(app, 32)} alt="" className={styles.icon} />

        <Text variant="body-sm/normal" color="text-strong">
          {getDisplayName(bot)}
        </Text>

        <span className={styles.tag}>
          <BotTag verified={((bot.public_flags ?? 0) & UserFlags.VerifiedBot) !== 0} />
        </span>
      </div>

      <Divider className={styles.divider} />

      {roles.length > 0 && (
        <div className={styles.field}>
          <Field label={intl.format(t.ROLES_LIST, { numRoles: roles.length })}>
            <div className={styles.roles}>
              {roles.map((role) => (
                <RolePill key={role.id} role={role} guild={guild} />
              ))}
            </div>
          </Field>
        </div>
      )}

      <PermissionList
        granted={granted}
        grantedTitle={intl.string(t.INTEGRATIONS_APPLICATION_GRANTED_PERMISSIONS)}
        denied={denied}
        deniedTitle={intl.string(t.INTEGRATIONS_APPLICATION_DENIED_PERMISSIONS)}
      />
    </Card>
  );
};
