import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Dialog,
  ScrollerThin,
  UserProfileThemeContainer,
  useProfileAssets,
  useUserProfileData,
  type APIPresence,
} from 'discord-mana';
import { useOwnPresence } from '@/features/account-panel/hooks/useOwnPresence';
import { ProfileContexts, openFullProfile, useProfileData } from '@/features/user-profile';
import { openCustomStatus } from '@/features/users';
import styles from './AccountPopout.module.css';
import { AccountPopoutActions } from './AccountPopoutActions';
import { AccountPopoutHeader } from './AccountPopoutHeader';
import { AccountPopoutName } from './AccountPopoutName';

const AVATAR_SIZE = 80;

interface AccountPopoutProps {
  user: User;
  onClose: () => void;
}

const Profile = ({ user, onClose }: AccountPopoutProps) => {
  const presence = useOwnPresence();
  const profile = useProfileData(user, null);
  const data = useUserProfileData(user, null, { ...profile, presence: presence as APIPresence });
  const avatarSrc = useProfileAssets().profileAvatarURL({ user, canAnimate: false, size: AVATAR_SIZE });

  const openProfile = () => {
    onClose();
    openFullProfile(user);
  };

  const editStatus = (prompt?: string) => {
    onClose();
    openCustomStatus(prompt);
  };

  return (
    <Dialog aria-label={intl.string(t.USER_PROFILE_ACCOUNT_POPOUT_BUTTON_A11Y_LABEL)} className={styles.popout}>
      <UserProfileThemeContainer
        userId={user.id}
        displayProfile={data.displayProfile}
        avatarSrc={avatarSrc}
        themeType="POPOUT"
        profileFrame={data.profileFrame}
      >
        <AccountPopoutHeader data={data} avatarSrc={avatarSrc} onOpenProfile={openProfile} onEditStatus={editStatus} />

        <ScrollerThin fade className={styles.body}>
          <AccountPopoutName data={data} onOpenProfile={openProfile} />
          <AccountPopoutActions user={user} status={presence.status} onClose={onClose} />
        </ScrollerThin>
      </UserProfileThemeContainer>
    </Dialog>
  );
};

/** Opens from the user's name in the panel. */
export const AccountPopout = (props: AccountPopoutProps) => (
  <ProfileContexts guildId={null}>
    <Profile {...props} />
  </ProfileContexts>
);
