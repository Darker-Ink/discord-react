import { getSortedRoles, type Guild, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AvatarSizes,
  DEFAULT_ROLE_COLOR_STRING,
  getEnhancedColorStrings,
  getRoleColorString,
  getRoleColorStrings,
  getUserDisplayName,
  Heading,
  RoleDot,
  Text,
  UserBio,
} from 'discord-mana';
import { useState } from 'react';
import { ProfileContexts, useProfileData } from '@/features/user-profile';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser, useMember } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import styles from './OwnProfileCard.module.css';

interface OwnProfileProps {
  guild: Guild;
  user: User;
}

const OwnProfile = ({ guild, user }: OwnProfileProps) => {
  const [isHovering, setHovering] = useState(false);
  const shownUser = useVisibleUser(user);
  const member = useMember(guild.id, user.id);
  const { profile } = useProfileData(user, guild.id);
  const bio = profile?.guild_member_profile?.bio || profile?.user_profile?.bio;
  const roles = getSortedRoles(guild).filter(({ id }) => member?.roles.includes(id));

  return (
    <div className={styles.card}>
      <div onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
        <UserAvatar user={shownUser} size={AvatarSizes.SIZE_80} isAnimated={isHovering} />
      </div>

      <Text className={styles.name} variant="body-lg/medium" color="text-strong">
        {getUserDisplayName(user, member?.nick)}
      </Text>

      {bio && <UserBio userBio={bio} textColor="text-muted" />}

      {roles.length > 0 && (
        <>
          <hr className={styles.separator} />

          <Text className={styles.title} variant="body-xs/semibold" color="text-muted">
            {intl.string(t.ROLES)}
          </Text>

          <div className={styles.roles}>
            {roles.map((role) => (
              <div key={role.id} className={styles.role}>
                <RoleDot
                  className={styles.dot}
                  color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING}
                  colors={getEnhancedColorStrings(guild.features, getRoleColorStrings(role))}
                  background={false}
                />

                <Text variant="body-xs/medium" color="text-strong">
                  {role.name}
                </Text>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

/** What others see of the user, next to the questions that change it. */
export const OwnProfileCard = ({ guild }: { guild: Guild }) => {
  const user = useCurrentUser();

  return (
    user && (
      <div className={styles.profile}>
        <Heading variant="heading-sm/semibold" color="text-strong">
          {intl.string(t.CUSTOMIZE_COMMUNITY_PROFILE)}
        </Heading>

        <Text variant="body-xs/normal" color="text-muted">
          {intl.string(t.CUSTOMIZE_COMMUNITY_PROFILE_DESCRIPTION)}
        </Text>

        <ProfileContexts user={user} guildId={guild.id}>
          <OwnProfile guild={guild} user={user} />
        </ProfileContexts>
      </div>
    )
  );
};
