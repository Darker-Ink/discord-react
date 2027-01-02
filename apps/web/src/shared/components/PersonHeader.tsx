import type { Member, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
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
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import styles from './PersonHeader.module.css';

const AVATAR_SIZE = 48;

interface PersonHeaderProps {
  user: User;
  member?: Member;
  guildId: string;
  status?: StatusType;

  /** Opens more about them. */
  onOpen?: () => void;

  onClose: () => void;
  className?: string;
}

/** Who a panel for moderators is about. */
export const PersonHeader = ({ user, member, guildId, status, onOpen, onClose, className }: PersonHeaderProps) => {
  const visibleUser = useVisibleUser(user as APIProfileUser);
  const assets = useProfileAssets();

  return (
    <div className={clsx(styles.header, className)}>
      <div className={styles.person}>
        <Clickable className={clsx(onOpen && styles.openable)} onClick={onOpen}>
          <Avatar
            src={assets.profileAvatarURL({
              user,
              guildId,
              memberAvatar: member?.avatar,
              canAnimate: false,
              size: AVATAR_SIZE,
            })}
            size={AvatarSizes.SIZE_48}
            status={status}
            aria-label={user.username}
          />
        </Clickable>

        <div className={styles.names}>
          <div className={styles.name}>
            <Clickable className={clsx(onOpen && styles.openable)} onClick={onOpen}>
              <Text variant="body-lg/medium" color="text-strong">
                {getDisplayName(user, member)}
              </Text>
            </Clickable>

            <UserGuildTag
              primaryGuild={visibleUser.primary_guild}
              badgeSize={16}
              textVariant="heading-sm/semibold"
              className={styles.tag}
              containerClassName={styles.tagBox}
            />
          </div>

          <Clickable className={clsx(onOpen && styles.openable)} onClick={onOpen}>
            <Text variant="body-md/medium" color="text-default">
              {getUserTag(user)}
            </Text>
          </Clickable>
        </div>
      </div>

      <Clickable className={styles.close} aria-label={intl.string(t.CLOSE)} onClick={onClose}>
        <XSmallIcon size="md" color="currentColor" />
      </Clickable>
    </div>
  );
};
