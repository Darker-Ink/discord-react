import { intl, t } from '@discord/i18n';
import type { ModalRenderProps } from 'discord-mana';
import { QuestionModal } from '@/features/account/components/question/QuestionModal';

interface TurnOffModalProps extends ModalRenderProps {
  onConfirm: () => unknown;
}

export const TurnOffUsageDataModal = (props: TurnOffModalProps) => (
  <QuestionModal
    {...props}
    look="confirm"
    isDestructive
    title={intl.string(t.USAGE_STATISTICS_DISABLE_MODAL_TITLE)}
    confirmText={intl.string(t.USAGE_STATISTICS_DISABLE_MODAL_CONFIRM)}
    cancelText={intl.string(t.USAGE_STATISTICS_DISABLE_MODAL_CANCEL)}
  >
    {intl.string(t.USAGE_STATISTICS_DISABLE_MODAL_BODY)}
  </QuestionModal>
);

export const TurnOffPersonalizationModal = (props: TurnOffModalProps) => (
  <QuestionModal
    {...props}
    look="confirm"
    isDestructive
    title={intl.string(t.PERSONALIZATION_DISABLE_MODAL_TITLE)}
    confirmText={intl.string(t.PERSONALIZATION_DISABLE_MODAL_CONFIRM)}
    cancelText={intl.string(t.PERSONALIZATION_DISABLE_MODAL_CANCEL)}
  >
    {intl.string(t.PERSONALIZATION_DISABLE_MODAL_BODY)}
  </QuestionModal>
);

export const ConsentsFailedModal = ({ message, ...props }: ModalRenderProps & { message: string }) => (
  <QuestionModal
    {...props}
    look="confirm"
    isDestructive
    title={intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_FAILURE_TITLE)}
    confirmText={intl.string(t.OKAY)}
  >
    {message}
  </QuestionModal>
);
