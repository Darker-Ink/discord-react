import { UserProfileBadges, UserProfileUsernameSection, type UserProfileData } from 'discord-mana';
import styles from './AccountPopoutName.module.css';
import { CopyUsernameButton } from './CopyUsernameButton';

interface AccountPopoutNameProps {
  data: UserProfileData;
  onOpenProfile: () => void;
}

export const AccountPopoutName = ({ data, onOpenProfile }: AccountPopoutNameProps) => (
  <UserProfileUsernameSection
    className={styles.name}
    user={data.user}
    displayName={data.displayName}
    displayNameTrailing={<CopyUsernameButton username={data.user.username} />}
    pronouns={data.displayProfile?.pronouns}
    trailing={<UserProfileBadges displayProfile={data.displayProfile} themeType="POPOUT" />}
    onClickName={onOpenProfile}
  />
);
