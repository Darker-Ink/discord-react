import type { FormEvent, ReactNode } from 'react';

interface ModalFormProps {
  canSubmit?: boolean;
  onSubmit: () => unknown;

  /** Leaves the browser's own checks and messages out, for forms that check their fields themselves. */
  noValidate?: boolean;

  className?: string;
  children: ReactNode;
}

/** A form that Enter submits, and that's safe inside or around another modal. */
export const ModalForm = ({ canSubmit = true, onSubmit, noValidate, className, children }: ModalFormProps) => {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    // React sends events through portals, so a form in a nested modal would submit this one too.
    event.stopPropagation();

    if (canSubmit) {
      void onSubmit();
    }
  };

  return (
    <form className={className} noValidate={noValidate} onSubmit={handleSubmit}>
      {children}
    </form>
  );
};
