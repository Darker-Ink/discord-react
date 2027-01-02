import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, ArrowSmallRightIcon, CONNECTED_ACCOUNT_PLATFORMS, EyeSlashIcon, Text, Tooltip } from 'discord-mana';
import { ConnectionDetail } from '@/features/settings/pages/connected-apps/components/ConnectionDetail';
import { ConnectionSwitches } from '@/features/settings/pages/connected-apps/components/ConnectionSwitches';
import { useConnectionChanges } from '@/features/settings/pages/connected-apps/hooks/useConnectionChanges';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { getDetails } from '@/features/settings/pages/connected-apps/lib/details';
import { formatConnectionDay } from '@/features/settings/pages/connected-apps/lib/formatConnectionDay';
import { ConnectedPart } from './ConnectedPart';
import { VerifiedConnectionMark } from './VerifiedConnectionMark';
import styles from './ConnectionPreview.module.css';

interface ServiceConnectionProps {
  account: ConnectedAccount;
}

/** An account of a service like Steam, as it's on the profile. */
export const ServiceConnection = ({ account }: ServiceConnectionProps) => {
  const { type, name, verified } = account;
  const service = useShownPlatform(type);
  const changes = useConnectionChanges(account);
  const metadata = (changes.hasVisibleDetails && account.metadata) || {};
  const details = getDetails(type, metadata);
  const memberSince = formatConnectionDay(metadata.created_at);
  const url = CONNECTED_ACCOUNT_PLATFORMS[type]?.getPlatformUserUrl?.({ id: account.id, name, type, verified });

  const renderEnd = () => {
    if (!changes.isVisible) {
      return <EyeSlashIcon size="md" color="currentColor" className={styles.hidden} />;
    }

    return (
      url && (
        <Anchor href={url} aria-label={`${service.name}, ${name}, ${intl.string(t.OPEN_IN_BROWSER)}`}>
          <ArrowSmallRightIcon size="custom" width={16} height={16} color="currentColor" className={styles.open} />
        </Anchor>
      )
    );
  };

  return (
    <>
      <ConnectedPart title={intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_PREVIEW)}>
        <div className={styles.preview}>
          <div className={styles.account}>
            <Tooltip text={service.name}>
              <img
                className={styles.logo}
                src={service.icon}
                alt={intl.formatToPlainString(t.IMG_ALT_LOGO, { name: service.name })}
              />
            </Tooltip>

            <div className={styles.names}>
              <div className={styles.name}>
                <Tooltip overflowOnly text={name}>
                  <Text variant="body-sm/medium" color="interactive-text-active" className={styles.nameText}>
                    {name}
                  </Text>
                </Tooltip>

                {verified && <VerifiedConnectionMark isByTwitter={type === 'twitter' && metadata.verified === '1'} />}
                <span className={styles.end}>{renderEnd()}</span>
              </div>

              {memberSince && (
                <Text variant="body-xs/normal" color="text-default">
                  {intl.format(t.CONNECTIONS_PROFILE_MEMBER_SINCE, { date: memberSince })}
                </Text>
              )}
            </div>
          </div>

          {details.length > 0 && (
            <div className={styles.details}>
              {details.map((detail) => (
                <ConnectionDetail key={detail.field} detail={detail} value={metadata[detail.field] ?? ''} />
              ))}
            </div>
          )}
        </div>
      </ConnectedPart>

      <ConnectedPart title={intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_PRIVACY)}>
        <ConnectionSwitches account={account} changes={changes} className={styles.switches} />
      </ConnectedPart>
    </>
  );
};
