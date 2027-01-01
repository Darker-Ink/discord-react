import { intl, t } from '@discord/i18n';
import {
  ProfileEffects,
  ProfileFrame,
  UserProfileBadges,
  UserProfileBioSection,
  UserProfileThemeContainer,
  UserProfileUsernameSection,
  getUserDisplayName,
  Button,
} from 'discord-mana';
import { useMemo } from 'react';
import { ProfileContexts } from '@/features/user-profile';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { getShownAvatarURL, type ShownProfile } from '@/features/settings/pages/profiles/lib/shownProfile';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { PreviewAvatar } from './PreviewAvatar';
import { PreviewBanner } from './PreviewBanner';
import { PreviewStatus } from './PreviewStatus';
import styles from './ProfilePreview.module.css';

const AVATAR_SIZE = 80;

interface ProfilePreviewProps {
  form: ProfileForm;
  shown: ShownProfile;
}

/** The small profile as it would be after saving. Its banner and avatar can be changed right on it. */
export const ProfilePreview = ({ form, shown: { user, member, displayProfile } }: ProfilePreviewProps) => {
  const hasNitro = useNitroFeature('profileCustomization');
  const avatarSrc = getShownAvatarURL(form, AVATAR_SIZE);

  return (
    <ProfileContexts guildId={form.guildId}>
      <div className={styles.preview}>
        <UserProfileThemeContainer
          userId={user.id}
          displayProfile={displayProfile}
          avatarSrc={avatarSrc}
          themeType="POPOUT"
          forceShowPremium={hasNitro}
          className={styles.profile}
        >
          <div className={styles.header}>
            <PreviewBanner form={form} displayProfile={displayProfile} avatarSrc={avatarSrc} />
            <PreviewAvatar form={form} shown={{ user, member, displayProfile }} />
            <PreviewStatus user={user} />
          </div>

          <div className={styles.body} inert>
            <UserProfileUsernameSection
              user={user}
              displayName={getUserDisplayName(user, member?.nick)}
              displayNameStyles={member?.display_name_styles ?? undefined}
              pronouns={displayProfile.pronouns}
              trailing={<UserProfileBadges displayProfile={displayProfile} themeType="POPOUT" />}
            />

            <UserProfileBioSection userBio={displayProfile.bio} />
          </div>

          <div className={styles.footer}>
            <Button variant="primary" size="sm" fullWidth text={intl.string(t.USER_SETTINGS_EXAMPLE_BUTTON)} />
          </div>
        </UserProfileThemeContainer>
      </div>
    </ProfileContexts>
  );
};
