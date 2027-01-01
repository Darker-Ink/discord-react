import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, Heading } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { getDisplayName } from '@/shared/lib/names';
import styles from './BadgeListTitle.module.css';

const MAX_NAME_LENGTH = 19;

/** Long names are cut, and have the avatar in the line then. */
export const BadgeListTitle = ({ user }: { user?: User }) => {
  const characters = Array.from(getDisplayName(user));
  const isLong = characters.length > MAX_NAME_LENGTH;

  const avatar = user && (
    <UserAvatar user={{ ...user, avatar_decoration_data: null }} size={AvatarSizes.SIZE_24} className={styles.avatar} />
  );

  const shortName = (
    <span className={styles.longName}>
      {avatar}
      {characters.slice(0, MAX_NAME_LENGTH).join('')}...
    </span>
  );

  return (
    <div className={styles.title}>
      {!isLong && avatar}

      <Heading variant="heading-lg/semibold" color="text-strong">
        {user
          ? intl.format(t.BADGE_DIRECTORY_TITLE_FOR_USER, { username: isLong ? shortName : characters.join('') })
          : intl.string(t.BADGE_DIRECTORY_YOUR_BADGES)}
      </Heading>
    </div>
  );
};
