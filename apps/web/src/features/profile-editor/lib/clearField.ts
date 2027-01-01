import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { getFieldState, type StyleField } from './fieldState';

export interface ClearAction {
  /** A server's profile goes back to what the main one has. */
  isReset: boolean;

  label: string;
  onClick: () => void;
}

interface ClearLabels {
  remove: string;
  reset: string;
}

/** The small button on a tile that takes something off. Undefined when there's nothing of its own. */
export const getClearAction = (
  form: ProfileForm,
  field: StyleField,
  labels: ClearLabels,
  onClick = () => form.change({ [field]: null }),
): ClearAction | undefined => {
  const { own, hasFallback } = getFieldState(form, field);

  return own === null
    ? undefined
    : { isReset: hasFallback, label: hasFallback ? labels.reset : labels.remove, onClick };
};
