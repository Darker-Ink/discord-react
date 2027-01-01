import { useState } from 'react';
import { getFieldErrors, type FieldErrors } from '@/features/modals/lib/FormError';
import { useSubmit } from './useSubmit';

const NO_ERRORS: FieldErrors = {};

/**
 * Like `useSubmit`, but errors about a field go to that field. `error` is left for everything else.
 *
 * `shownFields` are the names of those that the form has a place for. The first error about any other one becomes
 * `error`. Without it, every field is expected to show its own.
 */
export const useFormSubmit = <Args extends unknown[] = []>(
  action: (...args: Args) => unknown,
  onSuccess?: () => void,
  shownFields?: string[],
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

  const clearErrors = () => {
    setFieldErrors(NO_ERRORS);
    clearError();
  };

  const isShown = (shownFields ?? Object.keys(fieldErrors)).some((field) => fieldErrors[field]);

  return { submit, isPending, fieldErrors, error: isShown ? undefined : error, clearErrors };
};

export type FormSubmit = ReturnType<typeof useFormSubmit>;
