import { useState } from 'react';
import { getFieldErrors, type FieldErrors } from '@/features/modals/lib/FormError';
import { useSubmit } from './useSubmit';

const NO_ERRORS: FieldErrors = {};

/** Like `useSubmit`, but errors about a field go to that field. `error` is left for everything else. */
export const useFormSubmit = <Args extends unknown[] = []>(
  action: (...args: Args) => unknown,
  onSuccess?: () => void,
) => {
  const [fieldErrors, setFieldErrors] = useState(NO_ERRORS);

  const { submit, isPending, error, clearError } = useSubmit(async (...args: Args) => {
    setFieldErrors(NO_ERRORS);

    try {
      await action(...args);
    } catch (caught) {
      setFieldErrors(getFieldErrors(caught));

      throw caught;
    }
  }, onSuccess);

  const hasFieldErrors = Object.values(fieldErrors).some(Boolean);

  const clearErrors = () => {
    setFieldErrors(NO_ERRORS);
    clearError();
  };

  return { submit, isPending, fieldErrors, error: hasFieldErrors ? undefined : error, clearErrors };
};

export type FormSubmit = ReturnType<typeof useFormSubmit>;
