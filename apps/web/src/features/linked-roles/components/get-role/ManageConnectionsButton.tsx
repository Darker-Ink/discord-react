import { intl, t } from '@discord/i18n';
import { TextButton } from 'discord-mana';
import { openFromModal } from '@/features/linked-roles/lib/openFromModal';

export const ManageConnectionsButton = ({ onClose }: { onClose: () => void }) => (
  <TextButton
    variant="primary"
    text={intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MANAGE_CONNECTIONS)}
    onClick={() => openFromModal('connections_category', onClose)}
  />
);
