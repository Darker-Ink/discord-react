import { intl, t } from '@discord/i18n';
import {
  CustomStatusBubble,
  ProfileEffects,
  USER_PROFILE_SPECS,
  UserBanner,
  UserProfileAvatar,
  UserProfileBadges,
  UserProfileThemeContainer,
  UserProfileUsernameSection,
  useProfileAssets,
  useUserProfileData,
  type APIProfileUser,
  type APIUserProfile,
  type StatusType,
} from 'discord-mana';
import type { CustomStatus } from '@/features/users/lib/customStatus';
import { useProfileCollectibles } from '@/shared/hooks/useProfileCollectibles';
import styles from './StatusPreview.module.css';

const THEME_TYPE = 'POPOUT';

const AVATAR_SIZE = USER_PROFILE_SPECS[THEME_TYPE]!.avatarSize;

interface StatusPreviewProps extends Pick<CustomStatus, 'text' | 'emoji'> {
  user: APIProfileUser;
  profile?: APIUserProfile | null;
  onlineStatus: StatusType;

  /** Shown while there's no status. */
  placeholder: string;

  /** Whether the modal is done opening. */
  hasEntered: boolean;
}

/** The top of your profile, with the status that's being written. */
export const StatusPreview = ({
  user,
  profile,
  onlineStatus,
  text,
  emoji,
  placeholder,
  hasEntered,
}: StatusPreviewProps) => {
  const { displayProfile, displayName } = useUserProfileData(user, null, { profile });
  const { profileEffect } = useProfileCollectibles(profile ?? null, null);
  const assets = useProfileAssets();

  const avatarSrc = assets.profileAvatarURL({ user, canAnimate: false, size: AVATAR_SIZE });

  const label =
    text || emoji
      ? intl.formatToPlainString(t.CUSTOM_STATUS_PREVIEW_A11Y_LABEL, { emoji: emoji?.name ?? '', text })
      : intl.formatToPlainString(t.CUSTOM_STATUS_PREVIEW_EXAMPLE_A11Y_LABEL, { placeholder });

  return (
    <div role="img" aria-label={label} className={styles.preview}>
      <UserProfileThemeContainer
        userId={user.id}
        displayProfile={displayProfile}
        avatarSrc={avatarSrc}
        themeType={THEME_TYPE}
      >
        <header>
          <UserBanner userId={user.id} displayProfile={displayProfile} avatarSrc={avatarSrc} themeType={THEME_TYPE} />

          <div inert>
            <UserProfileAvatar
              user={user}
              displayProfile={displayProfile}
              avatarSize={AVATAR_SIZE}
              previewStatus={onlineStatus}
            />
          </div>

          <CustomStatusBubble
            emoji={emoji}
            text={text || null}
            placeholder={{ text: placeholder, label: `${intl.string(t.EXAMPLE)}: ${placeholder}` }}
            statusLabel={intl.string(t.CUSTOM_STATUS_YOUR_CUSTOM_STATUS_A11Y_LABEL)}
            themeType={THEME_TYPE}
            hasEntered={hasEntered}
          />
        </header>

        <ProfileEffects profileEffect={profileEffect} />

        <div inert className={styles.names}>
          <UserProfileUsernameSection
            user={user}
            displayName={displayName}
            pronouns={displayProfile?.pronouns}
            trailing={<UserProfileBadges displayProfile={displayProfile} themeType={THEME_TYPE} />}
          />
        </div>
      </UserProfileThemeContainer>
    </div>
  );
};
