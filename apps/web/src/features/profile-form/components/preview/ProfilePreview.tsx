import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Button,
  getUserDisplayName,
  ProfileEffects,
  ProfileFrame,
  UserProfileBadges,
  UserProfileBioSection,
  UserProfileThemeContainer,
  UserProfileUsernameSection,
} from 'discord-mana';
import { ProfileContexts } from '@/features/user-profile';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { getShownAvatarURL, type ShownProfile } from '@/features/profile-form/lib/shownProfile';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useProfileCollectibles } from '@/shared/hooks/useProfileCollectibles';
import { PreviewAvatar } from './PreviewAvatar';
import { PreviewBanner } from './PreviewBanner';
import { PreviewStatus } from './PreviewStatus';
import styles from './ProfilePreview.module.css';

const AVATAR_SIZE = 80;

interface ProfilePreviewProps {
  form: ProfileForm;
  shown: ShownProfile;

  /** Nothing on it can be changed, and the status is left out. */
  isStatic?: boolean;

  /** Only the names: no bio, button or frame. */
  isShort?: boolean;

  className?: string;
}

/** The small profile as it would be after saving. Its banner and avatar can be changed right on it. */
export const ProfilePreview = ({ form, shown, isStatic = false, isShort = false, className }: ProfilePreviewProps) => {
  const { user, member, displayProfile } = shown;
  const hasNitro = useNitroFeature('profileCustomization');
  const { profileEffect, profileFrame } = useProfileCollectibles(shown.profile, form.guildId);
  const frame = isShort ? null : profileFrame;
  const avatarSrc = getShownAvatarURL(form, AVATAR_SIZE);

  return (
    <ProfileContexts user={user} guildId={form.guildId}>
      <div className={clsx(styles.preview, className)}>
        <UserProfileThemeContainer
          userId={user.id}
          displayProfile={displayProfile}
          avatarSrc={avatarSrc}
          themeType="POPOUT"
          profileFrame={frame}
          forceShowPremium={hasNitro}
          className={styles.profile}
        >
          <div className={styles.header}>
            <PreviewBanner isStatic={isStatic} form={form} displayProfile={displayProfile} avatarSrc={avatarSrc} />
            <PreviewAvatar isStatic={isStatic} form={form} shown={shown} />
            {!isStatic && <PreviewStatus user={user} />}
          </div>

          <div className={styles.body} inert>
            <UserProfileUsernameSection
              user={user}
              displayName={getUserDisplayName(user, member?.nick)}
              displayNameStyles={member?.display_name_styles ?? undefined}
              pronouns={displayProfile.pronouns}
              trailing={<UserProfileBadges displayProfile={displayProfile} themeType="POPOUT" />}
            />

            {!isShort && <UserProfileBioSection userBio={displayProfile.bio} />}
          </div>

          {!isShort && (
            <div className={styles.footer}>
              <Button variant="primary" size="sm" fullWidth text={intl.string(t.USER_SETTINGS_EXAMPLE_BUTTON)} />
            </div>
          )}

          {profileEffect && <ProfileEffects profileEffect={profileEffect} />}
          {frame && <ProfileFrame frame={frame} className={styles.frame} />}
        </UserProfileThemeContainer>
      </div>
    </ProfileContexts>
  );
};
