import {
  ExpressiveModal,
  InlineNotice,
  Modal,
  Stack,
  type GraphicProps,
  type ModalAction,
  type ModalProps,
} from 'discord-mana';
import type { FormSubmit } from '@/features/modals/hooks/useFormSubmit';
import { ModalForm } from './ModalForm';

export interface FormModalFrameProps extends Omit<ModalProps, 'actions' | 'notice'> {
  form: Pick<FormSubmit, 'submit' | 'isPending' | 'error'>;

  /** An illustration above the title. It also centers the title. */
  graphic?: GraphicProps;

  submitText: string;
  submitVariant?: ModalAction['variant'];
  canSubmit?: boolean;

  /** Null leaves the button out. */
  cancelText?: string | null;

  /** Closes the modal when it's left out. */
  onCancel?: () => void;
}

/** How a `FormModal` looks, for forms that run the action themselves, like those with errors under their fields. */
export const FormModalFrame = ({
  form: { submit, isPending, error },
  graphic,
  submitText,
  submitVariant = 'primary',
  canSubmit = true,
  cancelText = 'Cancel',
  onCancel,
  children,
  ...props
}: FormModalFrameProps) => {
  const cancelAction: ModalAction[] = cancelText
    ? [{ text: cancelText, variant: 'secondary', type: 'button', onClick: onCancel ?? props.onClose }]
    : [];

  const actions: ModalAction[] = [
    ...cancelAction,
    {
      text: submitText,
      variant: submitVariant,
      type: 'submit',
      disabled: !canSubmit,
      loading: isPending,

      // Would take it from the input that has it.
      autoFocus: false,
    },
  ];

  if (graphic) {
    return (
      <ModalForm canSubmit={canSubmit} onSubmit={submit}>
        <ExpressiveModal {...props} graphic={graphic} actions={actions}>
          <Stack gap={16}>
            {error && <InlineNotice type="critical" role="alert" message={error} />}
            {children}
          </Stack>
        </ExpressiveModal>
      </ModalForm>
    );
  }

  return (
    <ModalForm canSubmit={canSubmit} onSubmit={submit}>
      <Modal
        {...props}
        notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
        actions={actions}
      >
        {children}
      </Modal>
    </ModalForm>
  );
};
