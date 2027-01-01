import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Dialog,
  ProfileEffects,
  ProfileFrame,
  ScrollerThin,
  UserProfileActivities,
  UserProfileBioSection,
  UserProfileThemeContainer,
  useProfileAssets,
  useProfileFrameFadeIn,
  useUserProfileData,
  type APIPresence,
} from 'discord-mana';
import { useState } from 'react';
import { useOwnPresence } from '@/features/account-panel/hooks/useOwnPresence';
import { ProfileContexts, openFullProfile, useProfileData } from '@/features/user-profile';
import { useStreamerMode } from '@/shared/lib/streamerMode';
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

  const hidesPersonalInfo = useStreamerMode('hidesPersonalInfo');
  const fadeIn = useProfileFrameFadeIn(data.displayProfile?.profileFrameSkuId, data.profileFrame);
  const [isHovering, setHovering] = useState(false);

  const openProfile = () => {
    onClose();
    openFullProfile(user);
  };

  const openActivity = () => {
    onClose();
    openFullProfile(user, null, { tab: 'ACTIVITY' });
  };

  return (
    <Dialog
      aria-label={intl.string(t.USER_PROFILE_ACCOUNT_POPOUT_BUTTON_A11Y_LABEL)}
      className={styles.popout}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <UserProfileThemeContainer
        userId={user.id}
        displayProfile={data.displayProfile}
        avatarSrc={avatarSrc}
        themeType="POPOUT"
        profileFrame={data.profileFrame}
        innerClassName={styles.profile}
      >
        <AccountPopoutHeader data={data} avatarSrc={avatarSrc} onOpenProfile={openProfile} onClose={onClose} />

        <ScrollerThin fade className={styles.body}>
          <AccountPopoutName data={data} onOpenProfile={openProfile} />

          {/* Discord is taking these two out. They stay here. */}
          <UserProfileBioSection
            userBio={data.displayProfile?.bio}
            hidePersonalInformation={hidesPersonalInfo}
            onOpenProfile={openProfile}
          />

          <UserProfileActivities user={user} presence={data.presence} isCurrentUser onViewAllActivity={openActivity} />
          <AccountPopoutActions user={user} status={presence.status} onClose={onClose} />
        </ScrollerThin>

        {data.profileEffect && <ProfileEffects profileEffect={data.profileEffect} isHovering={isHovering} />}
        {data.profileFrame && <ProfileFrame frame={data.profileFrame} fadeIn={fadeIn} />}
      </UserProfileThemeContainer>
    </Dialog>
  );
};

/** Opens from the user's name in the panel. */
export const AccountPopout = (props: AccountPopoutProps) => (
  <ProfileContexts user={props.user} guildId={null}>
    <Profile {...props} />
  </ProfileContexts>
);
