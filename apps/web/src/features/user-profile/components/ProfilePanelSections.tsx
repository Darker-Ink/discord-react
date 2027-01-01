import { intl, t } from '@discord-react/intl';
import {
  Text,
  UserProfileActivities,
  UserProfileBadges,
  UserProfileBioSection,
  UserProfileMutuals,
  UserProfileSection,
  UserProfileThemeTypes,
  UserProfileUsernameSection,
  useUserProfileI18n,
  type UserProfileData,
} from 'discord-mana';
import styles from './ProfilePanel.module.css';

interface ProfilePanelSectionsProps {
  data: UserProfileData;
  onOpenProfile: () => void;
}

/** Everything under the banner. */
export const ProfilePanelSections = ({ data, onOpenProfile }: ProfilePanelSectionsProps) => {
  const { user, displayProfile, presence, memberSince } = data;
  const i18n = useUserProfileI18n();

  return (
    <div className={styles.sections}>
      <div className={styles.names}>
        <UserProfileUsernameSection
          user={user}
          displayName={data.displayName}
          onClickName={onOpenProfile}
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
