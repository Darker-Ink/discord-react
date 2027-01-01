import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import { Clickable, Tooltip, TrashIcon } from 'discord-mana';
import type { ShownOverride } from '@/features/server-settings/pages/integrations/hooks/useSortedOverrides';
import { isForAll } from '@/features/server-settings/pages/integrations/lib/overrides';
import { client } from '@/shared/lib/client';
import { AllowToggle } from './AllowToggle';
import { OverrideName } from './OverrideName';
import styles from './OverrideRow.module.css';

interface OverrideRowProps {
  guild: Guild;
  override: ShownOverride;
  isOfCommand: boolean;

  /** The user can use the commands that it's for. */
  canChange: boolean;

  onToggle: (permission: boolean) => void;
  onRemove: () => void;
}

const getLockReason = ({ guild, override, isOfCommand, canChange }: OverrideRowProps) => {
  if (!canChange) {
    return isOfCommand
      ? t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_COMMAND
      : t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_APPLICATION;
  }

  if (override.canChange) {
    return undefined;
  }

  if (override.type === ApplicationCommandPermissionType.User) {
    return override.id === client.permissions.getViewer(guild.id).userId
      ? t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_USER_SELF
      : t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_USER_OTHER;
  }

  return t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_ROLE;
};

/** One role, member or channel, and whether it's allowed. */
export const OverrideRow = (props: OverrideRowProps) => {
  const { guild, override, isOfCommand, canChange, onToggle, onRemove } = props;
  const reason = getLockReason(props);
  const lockReason = reason && intl.string(reason);

  // An app always keeps the ones for everyone and all channels.
  const canRemove = canChange && (isOfCommand || !isForAll(override, guild.id));

  return (
    <div className={styles.row}>
      <div className={styles.name}>
        <OverrideName guild={guild} id={override.id} type={override.type} lockReason={lockReason} />
      </div>

      <div className={styles.actions}>
        {canRemove && (
          <div className={styles.remove}>
            <Clickable
              aria-label={intl.string(t.INTEGRATIONS_APPLICATION_PERMISSION_ENTRY_REMOVE_ARIA_LABEL)}
              onClick={onRemove}
            >
              <TrashIcon size="md" color="currentColor" className={styles.trash} />
            </Clickable>
          </div>
        )}

        <Tooltip text={lockReason} shouldShow={lockReason !== undefined} position="left">
          <div>
            <AllowToggle isAllowed={override.permission} isDisabled={lockReason !== undefined} onChange={onToggle} />
          </div>
        </Tooltip>
      </div>
    </div>
  );
};
