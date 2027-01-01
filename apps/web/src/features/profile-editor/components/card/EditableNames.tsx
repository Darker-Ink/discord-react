import type { ReactNode } from 'react';
import { UserProfileUserTag, type APIProfileUser } from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { NameField } from './NameField';
import { PronounsField } from './PronounsField';
import { TagField } from './TagField';
import styles from './EditableNames.module.css';

interface EditableNamesProps {
  form: ProfileForm;
  badges: ReactNode;
}

/** The names on the profile, which can be changed where they are. */
export const EditableNames = ({ form, badges }: EditableNamesProps) => (
  <div>
    <NameField form={form} />

    <div className={styles.row}>
      <UserProfileUserTag user={form.user as APIProfileUser} />
      <div aria-hidden className={styles.dot} />
      <PronounsField form={form} />
      <TagField form={form} />
      {badges}
    </div>
  </div>
);
