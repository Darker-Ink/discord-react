import { intl, t } from '@discord/i18n';
import { Field } from 'discord-mana';
import { useConnectableApps } from '@/features/settings/pages/connected-apps/lib/connectableApps';
import { getAddablePlatforms } from '@/features/settings/pages/connected-apps/lib/platforms';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { AppButton } from './AppButton';
import { ServiceButton } from './ServiceButton';
import styles from './AddConnections.module.css';

/** A button for everything that can be connected. */
export const AddConnections = () => {
  const apps = useConnectableApps();
  const connectedTypes = useClientStore('account', ({ connections }) => connections.map(({ type }) => type as string));

  return (
    <Field label={intl.string(t.ADD_A_NEW_CONNECTION)}>
      <div className={styles.services}>
        {apps.map((app) => (
          <AppButton key={app.id} app={app} />
        ))}

        {getAddablePlatforms(new Set(connectedTypes)).map(({ type }) => (
          <ServiceButton key={type} type={type} />
        ))}
      </div>
    </Field>
  );
};
