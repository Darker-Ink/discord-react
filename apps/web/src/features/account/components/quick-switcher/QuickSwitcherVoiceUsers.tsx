import { Avatar, getDefaultAvatarURL } from 'discord-mana';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './QuickSwitcherVoiceUsers.module.css';

const MAX_SHOWN = 4;

interface VoiceUsersProps {
  users: Person[];
}

/** Who's in a voice channel, with the avatars over each other. */
export const QuickSwitcherVoiceUsers = ({ users }: VoiceUsersProps) => {
  // The number takes the place of one of them.
  const shown = users.length > MAX_SHOWN ? users.slice(0, MAX_SHOWN - 1) : users;
  const others = users.length - shown.length;

  return (
    <div className={styles.users}>
      {shown.map((user) => (
        <Avatar
          key={user.id}
          className={styles.user}
          src={getDefaultAvatarURL(user, 24)}
          size="SIZE_24"
          aria-label={getDisplayName(user)}
        />
      ))}

      {others > 0 && <div className={styles.others}>+{Math.min(others, 99)}</div>}
    </div>
  );
};
