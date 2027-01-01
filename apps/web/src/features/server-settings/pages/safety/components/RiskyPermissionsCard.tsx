import { intl, t } from '@discord/i18n';
import { CircleCheckIcon, CircleErrorIcon, Tooltip } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import {
  hasAllRiskyPermissions,
  removeRiskyPermissions,
  splitRiskyPermissions,
} from '@/features/server-settings/lib/riskyPermissions';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { client } from '@/shared/lib/client';
import { SafetyCard } from './SafetyCard';
import { SafetyItem } from './SafetyItem';
import styles from './RiskyPermissionsCard.module.css';

/** Opens the modal that takes the risky permissions away from everyone. */
export const RiskyPermissionsCard = () => {
  const guild = useOpenGuild();
  const everyoneRole = guild.roles[guild.id];

  if (!everyoneRole) {
    return null;
  }

  const count = splitRiskyPermissions(everyoneRole.permissions).enabled.length;

  const item = (
    <SafetyItem
      title={intl.string(t.GUILD_SETTINGS_SAFETY_EVERYONE_RISKY_PERMISSIONS)}
      description={intl.format(t.GUILD_SETTINGS_SAFETY_EVERYONE_RISKY_PERMISSIONS_DETAILS, { numPerms: count })}
      control={
        count > 0 ? (
          <CircleErrorIcon
            className={styles.warning}
            color="currentColor"
            aria-label={intl.string(t.SAFETY_REMOVE_RISKY_PERMS_ARIA_LABEL)}
          />
        ) : (
          <CircleCheckIcon
            className={styles.done}
            color="currentColor"
            aria-label={intl.string(t.SAFETY_REMOVE_RISKY_PERMS_ARIA_LABEL_COMPLETE)}
          />
        )
      }
    />
  );

  if (count === 0) {
    return <SafetyCard>{item}</SafetyCard>;
  }

  const safeRole = { ...everyoneRole, permissions: removeRiskyPermissions(everyoneRole.permissions) };

  // Without them, the user couldn't do as much as now.
  if (!hasAllRiskyPermissions(client.permissions.getGuildWithRole(guild.id, safeRole))) {
    return (
      <Tooltip text={intl.string(t.SAFETY_REMOVE_RISKY_PERMS_WARNING)}>
        <SafetyCard isDisabled>{item}</SafetyCard>
      </Tooltip>
    );
  }

  return (
    <SafetyCard onClick={() => void serverSettingsModals.riskyPermissions.open({ guild, everyoneRole })}>
      {item}
    </SafetyCard>
  );
};
