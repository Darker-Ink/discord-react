import type { AppRoleConnection, RequiredApp } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, Spinner, type ModalRenderProps } from 'discord-mana';
import { useEffect, useState } from 'react';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { AppConnection } from './AppConnection';
import { ServiceConnection } from './ServiceConnection';
import { UsageNotice } from './UsageNotice';
import styles from './ConnectedStep.module.css';

const useAppConnection = (applicationId: string | undefined) => {
  const [connections, setConnections] = useState<AppRoleConnection[]>([]);

  useEffect(() => {
    if (applicationId) {
      client.roles.getAppConnections().then(setConnections, () => undefined);
    }
  }, [applicationId]);

  return connections.find(({ application }) => application.id === applicationId);
};

interface ConnectedStepProps extends ModalRenderProps {
  /** The service. */
  type: string;

  app: RequiredApp | null | undefined;
  onDone: () => void;
}

/** Shows how an account looks on the profile now, and what others can see of it. */
export const ConnectedStep = ({ type, app, onDone, ...props }: ConnectedStepProps) => {
  const account = useClientStore('account', ({ connections }) => connections.find((entry) => entry.type === type));
  const appConnection = useAppConnection(app?.id);

  return (
    <Modal
      {...props}
      title={intl.formatToPlainString(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED, {
        platformName: getPlatform(type)?.name ?? app?.name ?? '',
      })}
      actions={[{ variant: 'primary', text: intl.string(t.DONE), onClick: onDone }]}
    >
      <UsageNotice variant="body-md/normal" onLeave={props.onClose} />

      <div className={styles.parts}>
        {account && <ServiceConnection account={account} />}
        {appConnection && <AppConnection connection={appConnection} />}
        {!account && !appConnection && <Spinner className={styles.loading} />}
      </div>
    </Modal>
  );
};
