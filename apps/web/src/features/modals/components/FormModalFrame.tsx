import {
  ExpressiveModal,
  InlineNotice,
  Modal,
  Stack,
  Text,
  type ExpressiveModalProps,
  type GraphicProps,
  type ModalAction,
  type ModalProps,
} from 'discord-mana';
import { intl, t } from '@discord/i18n';
import type { FormSubmit } from '@/features/modals/hooks/useFormSubmit';
import styles from './FormModalFrame.module.css';
import { ModalForm } from './ModalForm';

export interface FormModalFrameProps extends Omit<ModalProps, 'actions' | 'notice'> {
  /** Without the error when Discord doesn't show it. */
  form: Omit<FormSubmit, 'error' | 'fieldErrors' | 'clearErrors'> & Partial<Pick<FormSubmit, 'error'>>;

  /** An illustration above the title. It also centers the title. */
  graphic?: GraphicProps;

  /** Behind the illustration. */
  gradientColor?: ExpressiveModalProps['gradientColor'];

  /** Leaves the checks to the modal, instead of the browser's own bubbles for required fields. */
  noValidate?: boolean;

  submitText: string;
  submitVariant?: ModalAction['variant'];
  canSubmit?: boolean;

  /** For forms where nothing else has to be filled in first. */
  focusesSubmit?: boolean;

  /** Turns the button off while it's busy, instead of showing that it's loading. */
  disablesWhilePending?: boolean;

  /** For when it can't be stopped anymore. */
  disablesCancelWhilePending?: boolean;

  /** Shows what went wrong as small text under the form, instead of in a notice above the buttons. */
  showsErrorAsText?: boolean;

  /** Null leaves the button out. */
  cancelText?: string | null;

  /** Closes the modal when it's left out. */
  onCancel?: () => void;
}

/** How a `FormModal` looks, for forms that run the action themselves, like those with errors under their fields. */
export const FormModalFrame = ({
  form: { submit, isPending, error },
  graphic,
  gradientColor,
  noValidate,
  submitText,
  submitVariant = 'primary',
  canSubmit = true,
  focusesSubmit = false,
  disablesWhilePending = false,
  disablesCancelWhilePending = false,
  showsErrorAsText = false,
  cancelText = intl.string(t.CANCEL),
  onCancel,
  children,
  ...props
}: FormModalFrameProps) => {
  const cancelAction: ModalAction[] = cancelText
    ? [
        {
          text: cancelText,
          variant: 'secondary',
          type: 'button',
          disabled: disablesCancelWhilePending && isPending,
          onClick: onCancel ?? props.onClose,
        },
      ]
    : [];

  const actions: ModalAction[] = [
    ...cancelAction,
    {
      text: submitText,
      variant: submitVariant,
      type: 'submit',
      disabled: !canSubmit || (disablesWhilePending && isPending),
      loading: isPending && !disablesWhilePending,

      // Would take it from the input that has it.
      autoFocus: focusesSubmit,
    },
  ];

  if (graphic) {
    return (
      <ModalForm noValidate={noValidate} canSubmit={canSubmit} onSubmit={submit}>
        <ExpressiveModal {...props} gradientColor={gradientColor} graphic={graphic} actions={actions}>
          <Stack gap={16}>
            {error && <InlineNotice type="critical" role="alert" message={error} />}
            {children}
          </Stack>
        </ExpressiveModal>
      </ModalForm>
    );
  }

  return (
    <ModalForm noValidate={noValidate} canSubmit={canSubmit} onSubmit={submit}>
      <Modal
        {...props}
        notice={error && !showsErrorAsText ? { message: error, type: 'critical', role: 'alert' } : undefined}
        actions={actions}
      >
        {children}

        {error && showsErrorAsText && (
          <Text className={styles.error} variant="body-xs/normal" color="text-feedback-critical">
            {error}
          </Text>
        )}
      </Modal>
    </ModalForm>
  );
};
