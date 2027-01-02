import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, Field, InlineNotice } from 'discord-mana';
import { connectService } from '@/features/account';
import { useConnectionChanges } from '@/features/settings/pages/connected-apps/hooks/useConnectionChanges';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { confirmDisconnect } from '@/features/settings/pages/connected-apps/lib/confirmDisconnect';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';
import { ConnectionDetails } from './ConnectionDetails';
import { ConnectionHeader } from './ConnectionHeader';
import { ConnectionServerRow } from './ConnectionServerRow';
import { ConnectionSwitches } from './ConnectionSwitches';
import { ReconnectNotice } from './ReconnectNotice';
import { VerifiedTick } from './VerifiedTick';
import styles from './ConnectionFrame.module.css';

interface ConnectionCardProps {
  account: ConnectedAccount;
}

export const ConnectionCard = ({ account }: ConnectionCardProps) => {
  const { type, name, revoked, metadata, integrations = [] } = account;
  const platform = getPlatform(type);
  const shown = useShownPlatform(type);
  const changes = useConnectionChanges(account);

  if (!platform) {
    return null;
  }

  return (
    <div className={styles.connection}>
      <ConnectionHeader
        name={name}
        icon={shown.icon}
        badge={type === 'twitter' && metadata?.verified === '1' && <VerifiedTick />}
        service={
          shown.isLegacy
            ? intl.formatToPlainString(t.CONNECTION_DEPRECATION_SETTINGS_TITLE_SUFFIX, { platformName: shown.name })
            : shown.name
        }
        onDisconnect={() => void confirmDisconnect.open({ account, platform })}
      />

      <ReconnectNotice account={account} />
      {!revoked && <ConnectionDetails account={account} isMissingHinted={platform.hasDetails} />}
      <ConnectionSwitches account={account} changes={changes} className={styles.options} />
      {(revoked || integrations.length > 0) && <Divider />}

      {revoked && (
        <InlineNotice
          type="info"
          role="none"
          message={intl.format(t.CONNECTED_ACCOUNT_REVOKED, { onReconnect: () => void connectService(type) })}
        />
      )}

      {!revoked && integrations.length > 0 && (
        <Field label={intl.string(t.SUB_ENABLED_SERVERS)}>
          {integrations.map((server) => (
            <ConnectionServerRow key={server.id} server={server} />
          ))}
        </Field>
      )}
    </div>
  );
};
