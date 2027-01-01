import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { useQuarantineErrors } from '@/features/settings/pages/profiles/hooks/useQuarantineErrors';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { AboutMeSection } from './form/AboutMeSection';
import { CollectibleSections } from './form/CollectibleSections';
import { BannerColorSection, ThemeSection } from './form/ColorSections';
import { AvatarSection, BannerSection } from './form/ImageSections';
import { BadgesSection, WidgetsSection } from './form/LinkSections';
import { DisplayNameSection } from './form/NameSection';
import { PronounsSection } from './form/PronounsSection';
import { ServerTagSection } from './form/ServerTagSection';
import { ProfileLayout } from './ProfileLayout';
import styles from './MainProfile.module.css';

/** What the user looks like everywhere. */
export const MainProfile = ({ user }: { user: User }) => {
  const form = useProfileForm(user, null);
  const hasNitro = useNitroFeature('profileCustomization');
  const { guildId } = useCurrentRoute();
  const quarantined = useQuarantineErrors(user.id, guildId, false);

  return (
    <ProfileLayout form={form} previewTitle={intl.string(t.PROFILE_CUSTOMIZATION_PREVIEW)}>
      <div className={styles.sections}>
        <DisplayNameSection form={form} error={form.errors.global_name ?? quarantined.name} />
        <PronounsSection form={form} />
        <WidgetsSection user={user} />
        <AvatarSection form={form} />
        <CollectibleSections form={form} />

        {hasNitro ? (
          <>
            <BannerSection form={form} />
            <ThemeSection form={form} />
          </>
        ) : (
          <BannerColorSection form={form} />
        )}

        <AboutMeSection form={form} error={form.errors.bio ?? quarantined.bio} />
        <ServerTagSection form={form} />
        <BadgesSection />
      </div>
    </ProfileLayout>
  );
};
