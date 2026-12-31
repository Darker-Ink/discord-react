import { useSubmit } from '@/features/modals/hooks/useSubmit';
import { FormModalFrame, type FormModalFrameProps } from './FormModalFrame';

export interface FormModalProps extends Omit<FormModalFrameProps, 'form'> {
  /** The modal closes once it's done, and shows the error when it fails. */
  onSubmit: () => unknown;
}

/** A modal with a form. Enter submits it. */
export const FormModal = ({ onSubmit, ...props }: FormModalProps) => {
  const form = useSubmit(onSubmit, props.onClose);

  return <FormModalFrame {...props} form={form} />;
};
