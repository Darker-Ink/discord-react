import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import type { SavedFields } from './profileFields';

/** Whether the profile would have it after saving. */
export const isEquipped = ({ draft, saved }: ProfileForm, field: keyof SavedFields) => {
  const shown = draft[field] === undefined ? saved[field] : draft[field];

  return shown !== null;
};
