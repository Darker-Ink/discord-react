import type { User } from '@discord-react/core';
import clsx from 'clsx';
import {
  BotTag,
  BotTagTypes,
  DisplayNameEffectDisplayTypes,
  textVariantClassNames,
  UserGuildTag,
  UserNameWithEffects,
  type StatusType,
} from 'discord-mana';
import type { ReactNode } from 'react';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import styles from './PersonInfo.module.css';

interface PersonInfoProps {
  user: User;
  status: StatusType;
  isMobile?: boolean;

  /** Plays the avatar and shows the username next to the name. */
  isHighlighted: boolean;

  hasUsername?: boolean;
  children: ReactNode;
}

/** The avatar and names of someone, with `children` under them. */
export const PersonInfo = ({
  user,
  status,
  isMobile,
  isHighlighted,
  hasUsername = true,
  children,
}: PersonInfoProps) => {
  const visibleUser = useVisibleUser(user);
  const nickname = useClientStore('relationships', ({ relationships }) => relationships[user.id]?.nickname);
  const name = nickname ?? getDisplayName(user);

  return (
    <div className={clsx(styles.info, isHighlighted && styles.highlighted)}>
      <UserAvatar
        className={styles.avatar}
        user={visibleUser}
        status={status}
        isMobile={isMobile}
        isAnimated={isHighlighted}
      />

      <div className={styles.text}>
        <div className={clsx(styles.names, textVariantClassNames['body-md/medium'])}>
          <span className={styles.name}>
            <UserNameWithEffects
              userName={name}
              displayNameStyles={visibleUser.display_name_styles}
              effectDisplayType={DisplayNameEffectDisplayTypes.PLAIN}
            />
          </span>

          <UserGuildTag className={styles.tag} primaryGuild={visibleUser.primary_guild} disableGuildProfile />
          {hasUsername && <span className={styles.username}>{getUserTag(user)}</span>}
          {user.bot && <BotTag type={BotTagTypes.BOT} />}
        </div>

        <div className={styles.details}>{children}</div>
      </div>
    </div>
  );
};
