import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { useConnectableApps } from '@/features/settings/pages/connected-apps/lib/connectableApps';
import { getAddablePlatforms } from '@/features/settings/pages/connected-apps/lib/platforms';
import { AppButton } from './AppButton';
import { ConnectGrid } from './ConnectGrid';
import { ServiceButton } from './ServiceButton';

/** What can be connected, for outside of the settings. */
export const AddConnectionModal = (props: ModalRenderProps) => (
  <Modal {...props} title={intl.string(t.CONNECTIONS_ADD_CONNECTIONS)} actions={[]}>
    <ConnectGrid>
      {useConnectableApps().map((app) => (
        <AppButton key={app.id} app={app} isPlain />
      ))}

      {getAddablePlatforms(new Set()).map(({ type }) => (
        <ServiceButton key={type} type={type} isPlain onConnect={() => void props.onClose()} />
      ))}
    </ConnectGrid>
  </Modal>
);
