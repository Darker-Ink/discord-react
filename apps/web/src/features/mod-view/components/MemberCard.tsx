import type { Guild, Member, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Avatar,
  AvatarSizes,
  Clickable,
  Text,
  useProfileAssets,
  UserGuildTag,
  XSmallIcon,
  type APIProfileUser,
  type StatusType,
} from 'discord-mana';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import { MemberActions } from './MemberActions';
import styles from './MemberCard.module.css';

const AVATAR_SIZE = 48;

interface MemberCardProps {
  guild: Guild;
  user: User;
  member: Member | undefined;
  onClose: () => void;
}

/** Who it is, and what moderators can do about them. */
export const MemberCard = ({ guild, user, member, onClose }: MemberCardProps) => {
  const visibleUser = useVisibleUser(user as APIProfileUser);
  const status = usePresence(user.id, guild.id)?.status ?? 'offline';
  const assets = useProfileAssets();

  return (
    <div className={styles.card}>
      <div className={styles.person}>
        <div className={styles.who}>
          <Avatar
            src={assets.profileAvatarURL({
              user,
              guildId: guild.id,
              memberAvatar: member?.avatar,
              canAnimate: false,
              size: AVATAR_SIZE,
            })}
            size={AvatarSizes.SIZE_48}
            status={status as StatusType}
            aria-label={user.username}
          />

          <div className={styles.names}>
            <div className={styles.name}>
              <Text variant="body-lg/medium" color="text-strong">
                {getDisplayName(user, member)}
              </Text>

              <UserGuildTag
                primaryGuild={visibleUser.primary_guild}
                badgeSize={16}
                textVariant="heading-sm/semibold"
                className={styles.tag}
                containerClassName={styles.tagBox}
              />
            </div>

            <Text variant="body-md/medium" color="text-default">
              {getUserTag(user)}
            </Text>
          </div>
        </div>

        <Clickable className={styles.close} aria-label={intl.string(t.CLOSE)} onClick={onClose}>
          <XSmallIcon size="md" color="currentColor" />
        </Clickable>
      </div>

      <MemberActions guildId={guild.id} user={user} member={member} onClose={onClose} />
    </div>
  );
};
