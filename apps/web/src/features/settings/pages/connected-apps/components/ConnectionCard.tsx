import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, Field, InlineNotice, Switch } from 'discord-mana';
import { connectService } from '@/features/account';
import { useConnectionChanges } from '@/features/settings/pages/connected-apps/hooks/useConnectionChanges';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { confirmDisconnect } from '@/features/settings/pages/connected-apps/lib/confirmDisconnect';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';
import { ConnectionDetails } from './ConnectionDetails';
import { ConnectionHeader } from './ConnectionHeader';
import { ConnectionServerRow } from './ConnectionServerRow';
import { VerifiedTick } from './VerifiedTick';
import styles from './ConnectionFrame.module.css';

interface ConnectionCardProps {
  account: ConnectedAccount;
}

export const ConnectionCard = ({ account }: ConnectionCardProps) => {
  const { type, name, revoked, metadata, integrations = [] } = account;
  const platform = getPlatform(type);
  const shown = useShownPlatform(type);
  const { isVisible, hasVisibleDetails, syncsFriends, showsActivity, save, show } = useConnectionChanges(account);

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

      {!revoked && <ConnectionDetails account={account} isMissingHinted={platform.hasDetails} />}

      <div className={styles.options}>
        <Switch
          label={intl.string(t.DISPLAY_ON_PROFILE)}
          checked={isVisible}
          onChange={(visibility) => void show({ visibility })}
        />

        {platform.hasDetails && (
          <Switch
            label={intl.string(t.DISPLAY_DETAILS_ON_PROFILE)}
            checked={hasVisibleDetails}
            disabled={!isVisible || !metadata}
            onChange={(isShown) => void show({ metadata_visibility: isShown })}
          />
        )}

        {platform.hasActivity && (
          <Switch
            label={intl.formatToPlainString(t.DISPLAY_ACTIVITY, { platform: shown.name })}
            checked={showsActivity}
            onChange={(isShown) => void save({ show_activity: isShown })}
          />
        )}

        {platform.hasFriends && (
          <Switch
            label={intl.string(t.SYNC_FRIENDS)}
            checked={syncsFriends}
            onChange={(isOn) => void save({ friend_sync: isOn })}
          />
        )}
      </div>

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
