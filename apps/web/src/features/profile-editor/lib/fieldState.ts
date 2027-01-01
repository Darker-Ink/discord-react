import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import type { ProfileDraft, SavedFields } from '@/features/profile-form/lib/profileFields';

/** The fields whose picture or style can be taken off again. */
export type StyleField = Exclude<keyof SavedFields, 'name' | 'pronouns' | 'bio' | 'tagGuildId'>;

/** What a field will have after saving. `own` is without what a server's profile takes from the main one. */
export const getFieldState = <Field extends StyleField>(form: ProfileForm, field: Field) => {
  const { draft, saved, main, guildId } = form;
  const own = (draft[field] === undefined ? saved[field] : draft[field]) as SavedFields[Field] | ProfileDraft[Field];
  const fallback = guildId === null ? null : main[field];

  return {
    own: own ?? null,
    shown: own ?? fallback,
    isChanged: draft[field] !== undefined,
    hasFallback: fallback !== null,

    /** It shows what the main profile has. */
    isInherited: own === null && fallback !== null,
  };
};
