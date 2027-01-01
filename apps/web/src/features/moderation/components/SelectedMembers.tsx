import { intl, t } from '@discord-react/intl';
import { useRef } from 'react';
import {
  Anchor,
  HiddenVisually,
  Stack,
  StackedAvatarsWithList,
  Text,
  getDefaultAvatarURL,
  type StackedAvatarsHandle,
} from 'discord-mana';
import { ProfilePopout } from '@/features/user-profile';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './SelectedMembers.module.css';

const MAX_AVATARS = 3;

interface SelectedMembersProps {
  guildId: string;
  users: Person[];
}

/** Who an edit is for, on one line. */
export const SelectedMembers = ({ guildId, users }: SelectedMembersProps) => {
  const avatarsRef = useRef<StackedAvatarsHandle>(null);
  const names = users.map((user) => getDisplayName(user));

  return (
    <Stack direction="horizontal" gap={8} align="center">
      <StackedAvatarsWithList
        ref={avatarsRef}
        users={users.map((user) => ({ ...user, getAvatarURL: (_guildId, size) => getDefaultAvatarURL(user, size) }))}
        maxUsers={MAX_AVATARS}
        size="SIZE_20"
        aria-label="Selected members"
        renderUserPopout={({ id }, closePopout) => (
          <ProfilePopout
            user={users.find((user) => user.id === id)!}
            guildId={guildId}
            channelId={null}
            closePopout={closePopout}
          />
        )}
      />

      <Text
        className={styles.names}
        variant="body-sm/normal"
        color="text-subtle"
        lineClamp={1}
        title={names.slice(0, MAX_AVATARS).join(', ')}
      >
        <HiddenVisually>Editing roles for: </HiddenVisually>

        {names.length <= MAX_AVATARS ? (
          names.join(', ')
        ) : (
          <>
            {`${names[0]}, ${names[1]}, `}

            <Anchor onClick={(event) => avatarsRef.current?.openUserList(event.currentTarget)}>
              {intl.formatToPlainString(t.COUNT_REMAINING, { count: names.length - 2 })}
            </Anchor>
          </>
        )}
      </Text>
    </Stack>
  );
};
