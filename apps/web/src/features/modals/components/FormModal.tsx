import type { FormEvent } from 'react';
import { Modal, type ModalAction, type ModalProps } from 'discord-mana';
import { useSubmit } from '@/features/modals/hooks/useSubmit';

export interface FormModalProps extends Omit<ModalProps, 'actions' | 'notice'> {
  submitText: string;
  submitVariant?: ModalAction['variant'];

  /** Null leaves the button out. */
  cancelText?: string | null;

  canSubmit?: boolean;

  /** The modal closes once it's done, and shows the error when it fails. */
  onSubmit: () => unknown;
}

/** A modal with a form. Enter submits it. */
export const FormModal = ({
  submitText,
  submitVariant = 'primary',
  cancelText = 'Cancel',
  canSubmit = true,
  onSubmit,
  ...props
}: FormModalProps) => {
  const { onClose } = props;
  const { submit, isPending, error } = useSubmit(onSubmit, onClose);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    // React sends events through portals, so a form in a nested modal would submit this one too.
    event.stopPropagation();

    if (canSubmit) {
      void submit();
    }
  };

  const cancelAction: ModalAction[] = cancelText
    ? [{ text: cancelText, variant: 'secondary', type: 'button', onClick: onClose }]
    : [];

  return (
    <form onSubmit={handleSubmit}>
      <Modal
        {...props}
        notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
        actions={[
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
        ]}
      />
    </form>
  );
};
