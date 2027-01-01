import { isSyncedWithCategory, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, RefreshIcon, Text } from 'discord-mana';
import { channelModals } from '@/features/channels';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './SyncNotice.module.css';
import { UnsyncedIcon } from './UnsyncedIcon';

/** Whether the channel has the permissions of its category. */
export const SyncNotice = () => {
  const { channel, parent: category } = useOpenChannel();
  const { can } = usePermissions(category?.id);

  if (!category || !can(Permissions.ManageRoles)) {
    return null;
  }

  const isSynced = isSyncedWithCategory(channel, category);
  const text = isSynced ? t.CHANNEL_LOCKED_TO_CATEGORY : t.PERMISSIONS_UNSYNCED;

  return (
    <div className={styles.card}>
      {isSynced ? (
        <RefreshIcon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />
      ) : (
        <UnsyncedIcon className={styles.icon} />
      )}

      <Text variant="body-md/normal" className={styles.text}>
        {intl.format(text, { categoryName: category.name ?? '' })}
      </Text>

      {!isSynced && (
        <Button
          size="sm"
          variant="secondary"
          text={intl.string(t.SYNC_NOW)}
          onClick={() => void channelModals.syncPermissions.open({ channel, category })}
        />
      )}
    </div>
  );
};
