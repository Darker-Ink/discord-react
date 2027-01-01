import { intl, t } from '@discord/i18n';
import { useRef } from 'react';
import {
  HiddenVisually,
  Stack,
  StackedAvatarsWithList,
  Text,
  getDefaultAvatarURL,
  UserPopoutLoading,
  type StackedAvatarsHandle,
} from 'discord-mana';
import { preloadProfile, ProfilePopout } from '@/features/user-profile';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './SelectedMembers.module.css';

const MAX_AVATARS = 3;

interface SelectedMembersProps {
  guildId: string;
  users: Person[];
}

interface NamesProps {
  names: string[];
  onOpenList: (target: HTMLElement) => void;
}

const Names = ({ names, onOpenList }: NamesProps) => {
  const [first, second, third] = names;

  switch (names.length) {
    case 1:
      return intl.formatToPlainString(t.USER_SUMMARY_ONE, { first });

    case 2:
      return intl.formatToPlainString(t.USER_SUMMARY_TWO, { first, second });

    case 3:
      return intl.formatToPlainString(t.USER_SUMMARY_THREE, { first, second, third });

    default:
      return intl.format(t.MEMBER_SAFETY_BULK_ROLE_SELECTED_MORE, {
        first,
        second,
        count: names.length - 2,
        onOpen: (event) => onOpenList(event.currentTarget as HTMLElement),
      });
  }
};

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
        aria-label={intl.string(t.MEMBER_SAFETY_BULK_ROLE_SELECTED_LIST_LABEL)}
        getUserPopoutProps={({ id }) => ({
          preload: () =>
            preloadProfile(
              users.find((user) => user.id === id)!,
              guildId,
            ),

          loadingComponent: <UserPopoutLoading />,
        })}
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
        <HiddenVisually>{`${intl.string(t.MEMBER_SAFETY_BULK_ROLE_SELECTED_PREFIX)} `}</HiddenVisually>
        <Names names={names} onOpenList={(target) => avatarsRef.current?.openUserList(target)} />
      </Text>
    </Stack>
  );
};
