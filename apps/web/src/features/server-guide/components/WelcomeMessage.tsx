import { getGuildPermissions, Permissions, type Guild, type User } from '@discord/core';
import { Card, CrownIcon, Text } from 'discord-mana';
import { Fragment, useEffect } from 'react';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser, useGuild, useMember, useUser } from '@/shared/hooks/useEntities';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { useGuide } from '@/features/server-guide/hooks/useGuide';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import styles from './WelcomeMessage.module.css';

/** What's written in the message for the name of who reads it. */
const NAME_PLACEHOLDER = '[@username]';

const MANAGE = Permissions.ManageGuild | Permissions.ManageRoles;

/** Only people who manage the server can be the ones who say it. */
export const canManageGuide = (guild: Guild, userId: string) => {
  const member = client.stores.members.getState().members[guild.id]?.[userId];

  return (getGuildPermissions(guild, member, userId) & MANAGE) === MANAGE;
};

interface MessageProps {
  guild: Guild;
  author: User;
  message: string;
}

const Message = ({ guild, author, message }: MessageProps) => {
  const isStill = useReducedMotion();
  const user = useCurrentUser();
  const member = useMember(guild.id, author.id);
  const shownAuthor = useVisibleUser(author);

  // They may not manage the server anymore.
  if (!canManageGuide(guild, author.id) || !user) {
    return null;
  }

  return (
    <Card className={styles.card}>
      <div className={styles.avatar}>
        <UserAvatar user={shownAuthor} size="SIZE_48" isAnimated={!isStill} />
      </div>

      <div className={styles.content}>
        <div className={styles.author}>
          <Text variant="body-sm/semibold" color="text-strong">
            {getDisplayName({ ...author, nick: member?.nick })}
          </Text>

          {guild.owner_id === author.id && <CrownIcon className={styles.crown} size="xxs" color="currentColor" />}
        </div>

        <Text variant="body-md/medium">
          {message.split(NAME_PLACEHOLDER).map((part, index) => (
            <Fragment key={index}>
              {index > 0 && (
                <Text tag="span" variant="body-md/semibold">
                  @{getDisplayName(user)}
                </Text>
              )}

              {part}
            </Fragment>
          ))}
        </Text>
      </div>
    </Card>
  );
};

interface WelcomeCardProps {
  guildId: string;
  authorId: string;
  message: string;
}

export const WelcomeCard = ({ guildId, authorId, message }: WelcomeCardProps) => {
  const guild = useGuild(guildId);
  const author = useUser(authorId);

  useEffect(() => {
    client.members.request(guildId, [authorId]);
  }, [guildId, authorId]);

  return guild && author ? <Message guild={guild} author={author} message={message} /> : null;
};

/** What someone who manages the server says to new members. */
export const WelcomeMessage = ({ guildId }: { guildId: string }) => {
  const { welcomeMessage } = useGuide(guildId);
  const authorId = welcomeMessage?.author_ids[0];

  return welcomeMessage && authorId ? (
    <WelcomeCard guildId={guildId} authorId={authorId} message={welcomeMessage.message} />
  ) : null;
};
