import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import type { ReactNode } from 'react';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { getShownProfile } from '@/features/settings/pages/profiles/lib/shownProfile';
import { NameplateRow } from './preview/NameplateRow';
import { ProfilePreview } from './preview/ProfilePreview';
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

          <NameplateRow shown={shown} />
        </div>
      </div>

      <div className={styles.form}>{children}</div>
    </div>
  );
};
