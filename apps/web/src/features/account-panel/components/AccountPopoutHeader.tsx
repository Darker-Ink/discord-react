import { UserBanner, UserProfileAvatar, UserProfileCustomStatus, type UserProfileData } from 'discord-mana';
import styles from './AccountPopoutHeader.module.css';

interface AccountPopoutHeaderProps {
  data: UserProfileData;
  avatarSrc: string | null;
  onOpenProfile: () => void;
  onClose: () => void;
}

export const AccountPopoutHeader = ({ data, avatarSrc, onOpenProfile, onClose }: AccountPopoutHeaderProps) => {
  const { user, displayProfile, customStatus } = data;

  return (
    <div className={styles.header}>
      <UserBanner userId={user.id} displayProfile={displayProfile} avatarSrc={avatarSrc} themeType="POPOUT" />

      <UserProfileAvatar
        user={user}
        displayProfile={displayProfile}
        presence={data.presence}
        avatarDecorationOverride={data.avatarDecoration}
        avatarSize={80}
        onOpenProfile={onOpenProfile}
      />

      <UserProfileCustomStatus
        user={user}
        displayName={data.displayName}
        emoji={customStatus?.emoji}
        state={customStatus?.state}
        isCurrentUser
        themeType="POPOUT"
        onClose={onClose}
      />
    </div>
  );
};
