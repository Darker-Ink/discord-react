import {
  ProfileEffects,
  ProfileFrame,
  RestrictedCard,
  ScrollerNone,
  UserBanner,
  useHoverOrFocus,
  useIsRestricted,
  useProfileAssets,
  UserProfileAvatar,
  UserProfileCustomStatus,
  UserProfileHeaderButtons,
  UserProfileOverflowMenuButton,
  UserProfileRelationshipButton,
  UserProfileThemeContainer,
  UserProfileThemeTypes,
  useUserProfileData,
  type APIProfileUser,
  type UserProfileDataProps,
} from 'discord-mana';
import { useState, type ReactNode } from 'react';
import styles from './ProfilePanel.module.css';
import { ProfilePanelSections } from './ProfilePanelSections';

const THEME_TYPE = UserProfileThemeTypes.SIDEBAR;
const AVATAR_SIZE = 80;

interface ProfilePanelContentProps {
  user: APIProfileUser;
  dataProps: UserProfileDataProps;
  onOpenProfile: () => void;

  /** Stays at the bottom. */
  footer: ReactNode;
}

export const ProfilePanelContent = ({ user, dataProps, onOpenProfile, footer }: ProfilePanelContentProps) => {
  const data = useUserProfileData(user, null, dataProps);
  const { displayProfile, presence, customStatus, relationshipType } = data;
  const assets = useProfileAssets();
  const { isHovering, isHoveringOrFocusing, handlers } = useHoverOrFocus();
  const avatarSrc = assets.profileAvatarURL({ user: data.user, canAnimate: false, size: AVATAR_SIZE });

  const isRestricted = useIsRestricted(data);
  const [isShown, setIsShown] = useState(false);

  const themeProps = { displayProfile, avatarSrc, userId: user.id, themeType: THEME_TYPE };

  if (isRestricted && !isShown) {
    return (
      <UserProfileThemeContainer {...themeProps} className={styles.card}>
        <RestrictedCard data={data} layout="panel" onShow={() => setIsShown(true)} />
      </UserProfileThemeContainer>
    );
  }

  return (
    <div className={styles.hoverArea} {...handlers}>
      <UserProfileThemeContainer {...themeProps} profileFrame={data.profileFrame} className={styles.card}>
        <ScrollerNone className={styles.scroller}>
          {!user.system && (
            <UserProfileHeaderButtons>
              <UserProfileRelationshipButton user={user} isCurrentUser={false} relationshipType={relationshipType} />

              <UserProfileOverflowMenuButton
                user={user}
                isCurrentUser={false}
                relationshipType={relationshipType}
                isIgnored={data.isIgnored}
                displayProfile={displayProfile}
              />
            </UserProfileHeaderButtons>
          )}

          <div className={styles.header}>
            <UserBanner {...themeProps} className={styles.banner} animateOnHoverOrFocusOnly={!isHoveringOrFocusing} />

            <UserProfileAvatar
              user={data.user}
              displayProfile={displayProfile}
              presence={presence}
              avatarDecorationOverride={data.avatarDecoration}
              avatarSize={AVATAR_SIZE}
              onOpenProfile={onOpenProfile}
            />

            <UserProfileCustomStatus
              user={data.user}
              displayName={data.displayName}
              emoji={customStatus?.emoji}
              state={customStatus?.state}
              isCurrentUser={false}
              themeType={THEME_TYPE}
              disableToolbar={user.bot}
            />
          </div>

          <ProfilePanelSections data={data} isHovering={isHoveringOrFocusing} onOpenProfile={onOpenProfile} />
        </ScrollerNone>

        {footer && <div className={styles.footer}>{footer}</div>}
        {data.profileEffect && <ProfileEffects profileEffect={data.profileEffect} isHovering={isHovering} />}
        {data.profileFrame && <ProfileFrame frame={data.profileFrame} fadeIn={false} />}
      </UserProfileThemeContainer>
    </div>
  );
};
