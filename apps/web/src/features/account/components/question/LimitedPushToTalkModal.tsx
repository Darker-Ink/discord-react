import { intl, t } from '@discord-react/intl';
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
    title="Hey, just a quick heads up"
    confirmText={intl.string(t.DOWNLOAD)}
    cancelText={intl.string(t.OKAY)}
    onConfirm={onDownload}
  >
    Push to Talk (Limited) will only work when this browser tab has focus. Download the desktop application to get
    system-wide Push to Talk.
  </QuestionModal>
);
