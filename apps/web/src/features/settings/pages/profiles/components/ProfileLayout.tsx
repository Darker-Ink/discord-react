import { intl, t } from '@discord/i18n';
import { getNameplate, Heading } from 'discord-mana';
import type { ReactNode } from 'react';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { NameplateRow } from '@/features/profile-form/components/NameplateRow';
import { ProfilePreview } from '@/features/profile-form/components/preview/ProfilePreview';
import styles from './ProfileLayout.module.css';

interface ProfileLayoutProps {
  form: ProfileForm;
  previewTitle: string;
  children: ReactNode;
}

/** The form, with what it changes next to it. On a narrow window that's above it. */
export const ProfileLayout = ({ form, previewTitle, children }: ProfileLayoutProps) => {
  const shown = getShownProfile(form);

  return (
    <div className={styles.layout}>
      <div className={styles.previews}>
        <div>
          <Heading variant="body-md/medium" className={styles.title} lineClamp={1}>
            {previewTitle}
          </Heading>

          <ProfilePreview form={form} shown={shown} />
        </div>

        <div>
          <Heading variant="body-md/medium" className={styles.title}>
            {intl.string(t.USER_SETTINGS_NAMEPLATE)}
          </Heading>

          <NameplateRow shown={shown} className={getNameplate(shown.user, shown.member) ? undefined : styles.plain} />
        </div>
      </div>

      <div className={styles.form}>{children}</div>
    </div>
  );
};
