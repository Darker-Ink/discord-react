import type { User } from '@discord/core';
import { ScrollerThin, Text } from 'discord-mana';
import { UserMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useSmallAvatar } from '@/shared/hooks/useSmallAvatar';
import styles from './ListenerList.module.css';

const ListenerRow = ({ user }: { user: User }) => {
  const src = useSmallAvatar(user);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={null} />
  ));

  return (
    <>
      <div className={styles.row} onContextMenu={openContextMenu}>
        <img className={styles.avatar} src={src} alt="" />
        <span>{user.username}</span>
      </div>

      {contextMenu}
    </>
  );
};

interface ListenerListProps {
  title: string;
  people: User[];
}

/** Everyone who listens along, when they don't all fit in the bar. */
export const ListenerList = ({ title, people }: ListenerListProps) => (
  <div className={styles.list}>
    <Text className={styles.title} variant="body-sm/semibold" color="text-default">
      {title}
    </Text>

    <ScrollerThin className={styles.scroller} fade>
      {people.map((user) => (
        <ListenerRow key={user.id} user={user} />
      ))}
    </ScrollerThin>
  </div>
);
