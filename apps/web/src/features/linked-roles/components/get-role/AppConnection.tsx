import type { AppRoleConnection } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, CircleInformationIcon, Clickable, Text, Tooltip } from 'discord-mana';
import { openApp } from '@/features/discovery';
import { getAppDetails } from '@/features/linked-roles/lib/appDetails';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { AppDetail } from './AppDetail';
import { ConnectedPart } from './ConnectedPart';
import styles from './ConnectionPreview.module.css';

interface AppConnectionProps {
  connection: AppRoleConnection;
}

/** What an app says about the user on their profile. */
export const AppConnection = ({ connection }: AppConnectionProps) => {
  const { application: app, platform_name: platform, platform_username: username } = connection;
  const details = getAppDetails(connection);

  return (
    <ConnectedPart
      title={intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_PREVIEW)}
      hint={
        <Tooltip text={intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_TOOLTIP)}>
          <CircleInformationIcon size="xs" color="currentColor" />
        </Tooltip>
      }
    >
      <div className={styles.preview}>
        <Clickable className={styles.names} onClick={() => openApp(app.id)}>
          {platform && (
            <Text variant="body-sm/medium" color="interactive-text-default">
              {platform}
            </Text>
          )}

          {username && (
            <Text variant="body-sm/medium" color="interactive-text-active" className={styles.nameText}>
              {username}
            </Text>
          )}
        </Clickable>

        {details.length > 0 && (
          <div className={styles.appDetails}>
            {details.map((detail) => (
              <AppDetail key={detail.key} detail={detail} />
            ))}
          </div>
        )}

        <Clickable className={styles.poweredBy} onClick={() => openApp(app.id)}>
          <Text variant="body-xs/normal" color="text-muted">
            {intl.format(t.CONNECTIONS_PROFILE_POWERED_BY, {
              applicationHook: () => (
                <span key="app" className={styles.app}>
                  {app.bot && <UserAvatar user={app.bot} size={AvatarSizes.SIZE_16} />}

                  <Text variant="body-xs/normal" color="text-default">
                    {app.name}
                  </Text>
                </span>
              ),
            })}
          </Text>
        </Clickable>
      </div>
    </ConnectedPart>
  );
};
