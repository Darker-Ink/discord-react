import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MessageDivider, Text } from 'discord-mana';
import { Fragment, type ReactNode } from 'react';
import { GroupFaces } from '@/shared/components/GroupFaces';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useMember } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import styles from './UnwantedPeople.module.css';

interface UnwantedPeopleProps {
  /** Null in a group. */
  guildId: string | null;

  /** Who the user blocked or ignored. */
  users: User[];

  /** What else to know, under who it is. */
  notes: { icon: ReactNode; text: string }[];
}

interface RowProps {
  icon: ReactNode;
  children: ReactNode;
}

const Row = ({ icon, children }: RowProps) => (
  <div className={styles.row}>
    <div className={styles.icon}>{icon}</div>
    <Text variant="body-md/medium">{children}</Text>
  </div>
);

const PersonName = ({ user, guildId }: { user: User; guildId: string | null }) => (
  <Text tag="span" variant="body-md/semibold">
    {getDisplayName(user, useMember(guildId, user.id))}
  </Text>
);

const PeopleRow = ({ guildId, users }: Omit<UnwantedPeopleProps, 'notes'>) => {
  const [first, second] = users;

  const getText = () => {
    if (!second) {
      return intl.format(t.RESTRICTED_USER_JOIN_WARNING, {
        usernameHook: (_, key) => <PersonName key={key} user={first} guildId={guildId} />,
      });
    }

    const names = {
      usernameHook1: (_: ReactNode, key: string) => <PersonName key={key} user={first} guildId={guildId} />,
      usernameHook2: (_: ReactNode, key: string) => <PersonName key={key} user={second} guildId={guildId} />,
    };

    if (users.length === 2) {
      return intl.format(t.RESTRICTED_TWO_USERS_JOIN_WARNING, names);
    }

    return users.length === 3
      ? intl.format(t.RESTRICTED_THREE_USERS_JOIN_WARNING, names)
      : intl.format(t.RESTRICTED_MANY_USERS_JOIN_WARNING, { ...names, numberOfOtherUsers: users.length - 2 });
  };

  return (
    <Row
      icon={
        second ? (
          <GroupFaces back={first} front={second} size={32} isOnline={false} isTyping={false} />
        ) : (
          <UserAvatar user={first} />
        )
      }
    >
      {getText()}
    </Row>
  );
};

/** Says which people are somewhere that the user would rather not meet. */
export const UnwantedPeople = ({ guildId, users, notes }: UnwantedPeopleProps) => (
  <div className={styles.rows}>
    {users.length > 0 && <PeopleRow guildId={guildId} users={users} />}

    {notes.map(({ icon, text }, index) => (
      <Fragment key={index}>
        <MessageDivider />
        <Row icon={icon}>{text}</Row>
      </Fragment>
    ))}
  </div>
);
