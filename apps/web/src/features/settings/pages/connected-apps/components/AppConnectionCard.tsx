import type { AppAuthorization, ApplicationIdentity } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Switch } from 'discord-mana';
import { accountModals } from '@/features/account';
import { deauthorize } from '@/features/settings/pages/connected-apps/lib/authorizations';
import { getApplicationIconURL } from '@/shared/lib/applications';
import { client } from '@/shared/lib/client';
import { ConnectionHeader } from './ConnectionHeader';
import styles from './ConnectionFrame.module.css';

interface AppConnectionCardProps {
  identity: ApplicationIdentity;
  authorization?: AppAuthorization;
}

/** An account that's connected through the app of the service. */
export const AppConnectionCard = ({ identity, authorization }: AppConnectionCardProps) => {
  if (!authorization) {
    return null;
  }

  const { profile, provider_issued_user_id: identityId = '' } = identity;
  const { id, application, scopes } = authorization;

  const setVisible = async (isVisible: boolean) => {
    await client.profileWidgets.setIdentityVisible(application.id, identityId, isVisible).catch(() => undefined);
  };

  return (
    <div className={styles.connection}>
      <ConnectionHeader
        name={profile?.username ?? ''}
        icon={getApplicationIconURL(application)}
        hasRoundIcon
        service={application.name}
        serviceColor="text-strong"
        onDisconnect={() =>
          void accountModals.deauthorizeApp.open({ application, scopes, onConfirm: () => deauthorize(id) })
        }
      />

      <div className={styles.options}>
        <Switch
          label={intl.string(t.DISPLAY_ON_PROFILE)}
          checked={profile?.connection_visible ?? false}
          onChange={(isVisible) => void setVisible(isVisible)}
        />
      </div>
    </div>
  );
};
