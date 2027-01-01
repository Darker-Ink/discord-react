import { intl, t } from '@discord/i18n';
import { Clickable, Heading, PencilIcon, UserBanner, type DisplayProfile } from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { changeBanner } from '@/features/profile-form/lib/changeImages';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import styles from './PreviewBanner.module.css';

interface PreviewBannerProps {
  form: ProfileForm;
  displayProfile: DisplayProfile;
  avatarSrc: string | null;
  isStatic: boolean;
}

/** With Nitro a press changes it. Without it there's nothing to change but the color. */
export const PreviewBanner = ({ form, displayProfile, avatarSrc, isStatic }: PreviewBannerProps) => {
  const hasNitro = useNitroFeature('profileCustomization');

  return (
    <UserBanner
      userId={form.user.id}
      displayProfile={displayProfile}
      avatarSrc={avatarSrc}
      themeType="POPOUT"
      canUsePremiumProfileCustomization={hasNitro}
      overlay={
        hasNitro &&
        !isStatic && (
          <Clickable className={styles.change} onClick={() => changeBanner(form)}>
            <PencilIcon size="xs" color="white" />

            <Heading variant="body-sm/medium" color="text-overlay-light">
              {intl.string(t.CHANGE_BANNER)}
            </Heading>
          </Clickable>
        )
      }
    />
  );
};
