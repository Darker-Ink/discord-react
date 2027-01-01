import { intl, t } from '@discord/i18n';
import {
  ProfileOverlays,
  Text,
  UserProfileActivities,
  UserProfileBadges,
  UserProfileBioSection,
  UserProfileMutuals,
  UserProfileNoteButton,
  UserProfileSection,
  UserProfileThemeTypes,
  UserProfileUsernameSection,
  useUserProfileActions,
  useUserProfileI18n,
  type UserProfileData,
} from 'discord-mana';
import styles from './ProfilePanel.module.css';

interface ProfilePanelSectionsProps {
  data: UserProfileData;

  /** Shows the button for the note. */
  isHovering: boolean;

  onOpenProfile: () => void;
}

/** Everything under the banner. */
export const ProfilePanelSections = ({ data, isHovering, onOpenProfile }: ProfilePanelSectionsProps) => {
  const { user, displayProfile, presence, memberSince } = data;
  const i18n = useUserProfileI18n();
  const { onEditNote } = useUserProfileActions();

  return (
    <div className={styles.sections}>
      <div className={styles.names}>
        <UserProfileUsernameSection
          user={user}
          displayName={data.displayName}
          onClickName={onOpenProfile}
          displayNameTrailing={
            <UserProfileNoteButton note={data.note} isVisible={isHovering} onClick={() => onEditNote?.(user)} />
          }
          pronouns={displayProfile?.pronouns}
          trailing={
            <UserProfileBadges
              displayProfile={displayProfile}
              themeType={UserProfileThemeTypes.SIDEBAR}
              isBot={user.bot === true}
            />
          }
        />

        <UserProfileMutuals
          mutualFriends={data.mutualFriends}
          mutualGuilds={data.mutualGuilds}
          onOpenProfile={onOpenProfile}
        />
      </div>

      <ProfileOverlays data={data} isPopout />
      <UserProfileBioSection userBio={displayProfile?.bio} onOpenProfile={onOpenProfile} />

      <UserProfileSection
        heading={user.bot ? intl.string(t.BOT_PROFILE_CREATED_ON) : i18n.MEMBER_SINCE}
        headingColor="text-strong"
      >
        <Text variant="body-sm/normal">{i18n.DATE_FORMAT(memberSince)}</Text>
      </UserProfileSection>

      <div className={styles.cards}>
        <UserProfileActivities user={user} presence={presence} isCurrentUser={false} />
      </div>
    </div>
  );
};
