import type { AuthSession } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, XSmallIcon } from 'discord-mana';
import { formatLastUsed } from '@/features/settings/pages/account/lib/formatLastUsed';
import { client } from '@/shared/lib/client';
import { DeviceRow, getDeviceIcon } from './DeviceRow';
import styles from './SessionRow.module.css';

interface SessionRowProps {
  session: AuthSession;

  /** It can't be logged out here. */
  isCurrent?: boolean;
}

export const SessionRow = ({
  session: { id_hash: id, client_info: info, approx_last_used_time: lastUsed },
  isCurrent = false,
}: SessionRowProps) => {
  const os = info?.os ?? '';

  return (
    <DeviceRow
      icon={getDeviceIcon(os)}
      os={os.trim() ? os : intl.string(t.AUTH_SESSIONS_OS_UNKNOWN)}
      app={info?.platform}
      description={[info?.location ?? info?.ip, !isCurrent && formatLastUsed(lastUsed)].filter(Boolean).join(' · ')}
    >
      {!isCurrent && (
        <Clickable
          className={styles.logOut}
          aria-label={intl.string(t.AUTH_SESSIONS_SESSION_LOG_OUT)}
          onClick={() => void client.account.logOutSessions([id])}
        >
          <XSmallIcon size="md" color="currentColor" />
        </Clickable>
      )}
    </DeviceRow>
  );
};
