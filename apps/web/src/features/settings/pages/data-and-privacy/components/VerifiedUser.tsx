import { intl, t } from '@discord/i18n';
import { AvatarSizes, Clickable, Divider, Text, tokens, TrashIcon, XSmallIcon } from 'discord-mana';
import { Fragment, useEffect } from 'react';
import { accountModals } from '@/features/account';
import { openFullProfile } from '@/features/user-profile';
import {
  forgetDevice,
  forgetUser,
  formatVerifiedAt,
  toDevices,
  type VerifiedDevice,
} from '@/features/settings/pages/data-and-privacy/lib/verifiedDevices';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import styles from './VerifiedUser.module.css';

interface DeviceRowProps {
  userId: string;
  device: VerifiedDevice;
  index: number;
}

const DeviceRow = ({ userId, device, index }: DeviceRowProps) => (
  <div className={styles.device}>
    <div className={styles.text}>
      <Text variant="body-sm/semibold" color="interactive-text-active">
        {intl.format(t.E2EE_ANONYMOUS_DEVICE_TAG, { index: index + 1 })}
      </Text>

      <Text variant="body-sm/medium" color="text-default">
        {formatVerifiedAt(device.verifiedAt)}
      </Text>
    </div>

    <Clickable
      className={styles.button}
      onClick={() => accountModals.clearDevice.open({ onConfirm: () => forgetDevice(userId, device.key) })}
    >
      <XSmallIcon size="md" color={tokens.colors.INTERACTIVE_TEXT_DEFAULT} />
    </Clickable>
  </div>
);

interface VerifiedUserProps {
  userId: string;

  /** When each of their devices was verified. */
  keys: Record<string, number>;
}

export const VerifiedUser = ({ userId, keys }: VerifiedUserProps) => {
  const user = useClientStore('users', ({ users }) => users[userId]);
  const devices = toDevices(keys);

  useEffect(() => {
    if (!user) {
      client.users.get(userId).catch(() => undefined);
    }
  }, [user, userId]);

  const clear = () => accountModals.clearUser.open({ name: user?.username ?? '', onConfirm: () => forgetUser(userId) });

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        {user && <UserAvatar user={user} size={AvatarSizes.SIZE_40} className={styles.avatar} />}

        <div className={styles.text}>
          <Clickable className={styles.name} onClick={() => user && openFullProfile(user)}>
            <Text variant="body-md/semibold" color="interactive-text-active">
              {user && getDisplayName(user)}
            </Text>
          </Clickable>

          <Text variant="body-md/medium" color="text-default">
            {intl.format(t.E2EE_DEVICES_COUNT, { count: devices.length })}
          </Text>
        </div>

        <Clickable className={styles.clearAll} onClick={clear}>
          <TrashIcon size="xs" />
        </Clickable>
      </div>

      {devices.map((device, index) => (
        <Fragment key={device.key}>
          {index > 0 && <Divider className={styles.divider} />}
          <DeviceRow userId={userId} device={device} index={index} />
        </Fragment>
      ))}
    </div>
  );
};
