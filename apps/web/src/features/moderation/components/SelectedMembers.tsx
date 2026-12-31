import { HiddenVisually, Stack, StackedAvatars, Text, getDefaultAvatarURL } from 'discord-mana';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './SelectedMembers.module.css';

const MAX_AVATARS = 3;

const formatNames = (names: string[]) => {
  if (names.length <= 3) {
    return names.join(', ');
  }

  return `${names[0]}, ${names[1]}, +${names.length - 2} more`;
};

/** Who an edit is for, on one line. */
export const SelectedMembers = ({ users }: { users: Person[] }) => {
  const names = users.map((user) => getDisplayName(user));

  return (
    <Stack direction="horizontal" gap={8} align="center">
      <StackedAvatars
        users={users.map((user) => ({ ...user, getAvatarURL: (_guildId, size) => getDefaultAvatarURL(user, size) }))}
        maxUsers={MAX_AVATARS}
        size="SIZE_20"
        aria-label="Selected members"
      />

      <Text
        className={styles.names}
        variant="body-sm/normal"
        color="text-subtle"
        lineClamp={1}
        title={names.join(', ')}
      >
        <HiddenVisually>Editing roles for: </HiddenVisually>
        {formatNames(names)}
      </Text>
    </Stack>
  );
};
