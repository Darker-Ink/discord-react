import type { FormEvent, ReactNode } from 'react';

interface ModalFormProps {
  canSubmit?: boolean;
  onSubmit: () => unknown;
  className?: string;
  children: ReactNode;
}

/** A form that Enter submits, and that's safe inside or around another modal. */
export const ModalForm = ({ canSubmit = true, onSubmit, className, children }: ModalFormProps) => {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    // React sends events through portals, so a form in a nested modal would submit this one too.
    event.stopPropagation();

    if (canSubmit) {
      void onSubmit();
    }
  };

  return (
    <form className={className} onSubmit={handleSubmit}>
      {children}
    </form>
  );
};
