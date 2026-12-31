import { useState } from 'react';
import { getFieldErrors, type FieldErrors } from '@/features/modals/lib/FormError';
import { useSubmit } from './useSubmit';

const NO_ERRORS: FieldErrors = {};

/** Like `useSubmit`, but errors about a field go to that field. `error` is left for everything else. */
export const useFormSubmit = (action: () => unknown, onSuccess?: () => void) => {
  const [fieldErrors, setFieldErrors] = useState(NO_ERRORS);

  const { submit, isPending, error } = useSubmit(async () => {
    setFieldErrors(NO_ERRORS);

    try {
      await action();
    } catch (caught) {
      setFieldErrors(getFieldErrors(caught));

      throw caught;
    }
  }, onSuccess);

  const hasFieldErrors = Object.values(fieldErrors).some(Boolean);

  return { submit, isPending, fieldErrors, error: hasFieldErrors ? undefined : error };
};

export type FormSubmit = ReturnType<typeof useFormSubmit>;
