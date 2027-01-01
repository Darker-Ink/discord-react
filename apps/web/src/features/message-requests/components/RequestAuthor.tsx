import type { Channel, User } from '@discord-react/core';
import { getSnowflakeTime } from '@discord-react/core';
import {
  AvatarSizes,
  BotTag,
  BotTagTypes,
  formatTimeAgo,
  Text,
  textVariantClassNames,
  useMessageI18n,
} from 'discord-mana';
import clsx from 'clsx';
import { useRequestPreview } from '@/features/message-requests/hooks/useRequestPreview';
import { ProfileContexts } from '@/features/user-profile';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import { RequestMutualServers } from './RequestMutualServers';
import styles from './RequestAuthor.module.css';
import { RequestPreview } from './RequestPreview';

interface RequestAuthorProps {
  channel: Channel;
  user: User;

  /** Shows the message in place of the servers in common. */
  isHighlighted: boolean;
}

export const RequestAuthor = ({ channel, user, isHighlighted }: RequestAuthorProps) => {
  const preview = useRequestPreview(channel.id, user.id);
  const nickname = useClientStore('relationships', ({ relationships }) => relationships[user.id]?.nickname);
  const latestId = useClientStore('readStates', ({ readStates }) => readStates.get(channel.id)?.latestId ?? channel.id);
  const time = formatTimeAgo(getSnowflakeTime(latestId), undefined, useMessageI18n());

  return (
    <div className={clsx(styles.author, isHighlighted && styles.highlighted)}>
      <UserAvatar
        className={styles.avatar}
        user={useVisibleUser(user)}
        size={AvatarSizes.SIZE_40}
        isAnimated={isHighlighted}
      />

      <div className={styles.text}>
        <div className={styles.line}>
          <div className={clsx(styles.names, textVariantClassNames['body-md/medium'])}>
            <span className={styles.name}>{nickname ?? getDisplayName(user)}</span>
            <span className={styles.username}>{getUserTag(user)}</span>
            {user.bot && <BotTag type={BotTagTypes.BOT} />}
          </div>

          <Text className={styles.time} variant="body-xs/normal" color="text-muted">
            {time}
          </Text>
        </div>

        <div className={styles.roll}>
          <div className={styles.message} aria-hidden={!isHighlighted}>
            <RequestPreview {...preview} />
          </div>

          <div className={styles.servers} aria-hidden={isHighlighted}>
            <ProfileContexts guildId={null}>
              <RequestMutualServers user={user} />
            </ProfileContexts>
          </div>
        </div>
      </div>
    </div>
  );
};
