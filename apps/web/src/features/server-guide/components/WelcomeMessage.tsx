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
  const permissions = getGuildPermissions(guild, member, author.id);

  // They may not manage the server anymore.
  if ((permissions & MANAGE) !== MANAGE || !user) {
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

/** What someone who manages the server says to new members. */
export const WelcomeMessage = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const { welcomeMessage } = useGuide(guildId);
  const authorId = welcomeMessage?.author_ids[0];
  const author = useUser(authorId);

  useEffect(() => {
    if (authorId) {
      client.members.request(guildId, [authorId]);
    }
  }, [guildId, authorId]);

  return guild && author && welcomeMessage ? (
    <Message guild={guild} author={author} message={welcomeMessage.message} />
  ) : null;
};
