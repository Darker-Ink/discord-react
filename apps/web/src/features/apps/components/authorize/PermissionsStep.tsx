import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Checkbox, Text, XSmallIcon } from 'discord-mana';
import { listPermissions } from '@/features/apps/lib/permissions';
import type { AuthorizeGuild } from '@/features/apps/lib/types';
import styles from './PermissionsStep.module.css';

interface PermissionsStepProps {
  application: Application;
  guild: AuthorizeGuild;
  permissions: bigint;
  denied: bigint;
  onChange: (denied: bigint) => void;
}

/** What the bot may do in the server. Users can only give what they have themselves. */
export const PermissionsStep = ({ application, guild, permissions, denied, onChange }: PermissionsStepProps) => {
  const own = BigInt(guild.permissions);
  const offered = listPermissions(permissions & own);
  const missing = listPermissions(permissions & ~own);

  return (
    <div className={styles.step}>
      {offered.length > 0 && (
        <div>
          <Text variant="body-sm/medium" color="text-default">
            {intl.format(t.OAUTH2_CONFIRM_BOT_PERMISSIONS, {
              applicationName: application.name,
              guildName: guild.name,
            })}
          </Text>

          <ul className={styles.list}>
            {offered.map(({ key, bit, name }) => (
              <li key={key} className={styles.permission}>
                <Checkbox
                  checked={(denied & bit) === 0n}
                  label={name}
                  onChange={(isAllowed) => onChange(isAllowed ? denied & ~bit : denied | bit)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {missing.length > 0 && (
        <div>
          <Text variant="body-sm/medium" color="text-default">
            {intl.format(t.OAUTH2_DISABLED_PERMISSIONS, { applicationName: application.name })}
          </Text>

          <ul className={styles.list}>
            {missing.map(({ key, name }) => (
              <li key={key} className={styles.permission}>
                <div className={styles.missing}>
                  <XSmallIcon size="md" color="currentColor" className={styles.cross} />
                </div>

                <Text variant="body-md/normal">{name}</Text>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
