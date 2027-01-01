import { intl, t } from '@discord/i18n';
import type { ModalRenderProps } from 'discord-mana';
import { QuestionModal } from './QuestionModal';

export interface LimitedPushToTalkModalProps extends ModalRenderProps {
  onDownload: () => unknown;
}

/** Browsers only pass on keys while their tab has the focus. */
export const LimitedPushToTalkModal = ({ onDownload, ...props }: LimitedPushToTalkModalProps) => (
  <QuestionModal
    {...props}
    look="alert"
    title={intl.string(t.PTT_LIMITED_TITLE)}
    confirmText={intl.string(t.DOWNLOAD)}
    cancelText={intl.string(t.OKAY)}
    onConfirm={onDownload}
  >
    {intl.string(t.PTT_LIMITED_BODY)}
  </QuestionModal>
);
