import { intl, t } from '@discord-react/intl';
import type { ModalRenderProps } from 'discord-mana';
import { QuestionModal } from './QuestionModal';

export interface ServerDefaultModalProps extends ModalRenderProps {
  onNewServersOnly: () => unknown;
  onAllServers: () => unknown;
}

/** "No" only changes direct messages from new servers, and "Yes" those from the existing ones too. */
export const DirectMessagesDefaultModal = ({ onNewServersOnly, onAllServers, ...props }: ServerDefaultModalProps) => (
  <QuestionModal
    {...props}
    look="confirm"
    title={intl.string(t.USER_DM_SETTINGS_TITLE)}
    confirmText={intl.string(t.NO_TEXT)}
    cancelText={intl.string(t.YES_TEXT)}
    onConfirm={onNewServersOnly}
    onCancel={onAllServers}
  >
    {intl.string(t.USER_DM_SETTINGS_DESCRIPTION)}
  </QuestionModal>
);

export const MessageRequestsDefaultModal = ({ onNewServersOnly, onAllServers, ...props }: ServerDefaultModalProps) => (
  <QuestionModal
    {...props}
    look="confirm"
    title={intl.string(t.MESSAGE_REQUESTS_SETTING_GENERAL_MODAL_HEADER)}
    confirmText={intl.string(t.NO_TEXT)}
    cancelText={intl.string(t.YES_TEXT)}
    onConfirm={onNewServersOnly}
    onCancel={onAllServers}
  >
    {intl.string(t.MESSAGE_REQUESTS_SETTING_GENERAL_MODAL_DESCRIPTION)}
  </QuestionModal>
);
