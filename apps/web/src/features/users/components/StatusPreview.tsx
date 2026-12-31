import {
  CustomStatusBubble,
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
import styles from './StatusPreview.module.css';

const THEME_TYPE = 'POPOUT';

const AVATAR_SIZE = USER_PROFILE_SPECS[THEME_TYPE]!.avatarSize;

interface StatusPreviewProps extends Pick<CustomStatus, 'text' | 'emoji'> {
  user: APIProfileUser;
  profile?: APIUserProfile;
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
  const assets = useProfileAssets();

  const avatarSrc = assets.profileAvatarURL({ user, canAnimate: false, size: AVATAR_SIZE });
  const isEmpty = !text && !emoji;

  return (
    <div inert role="img" aria-label="Preview of your profile with the status" className={styles.preview}>
      <UserProfileThemeContainer
        userId={user.id}
        displayProfile={displayProfile}
        avatarSrc={avatarSrc}
        themeType={THEME_TYPE}
      >
        <header className={styles.header}>
          <UserBanner userId={user.id} displayProfile={displayProfile} avatarSrc={avatarSrc} themeType={THEME_TYPE} />

          <UserProfileAvatar
            user={user}
            displayProfile={displayProfile}
            avatarSize={AVATAR_SIZE}
            previewStatus={onlineStatus}
          />

          <CustomStatusBubble
            emoji={emoji}
            text={isEmpty ? placeholder : text || null}
            statusLabel="Your custom status"
            themeType={THEME_TYPE}
            hasEntered={hasEntered}
          />
        </header>

        <div className={styles.names}>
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
