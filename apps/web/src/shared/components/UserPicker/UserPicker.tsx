import { getDefaultAvatarURL } from 'discord-mana';
import { SearchPicker, type PickerProps } from '@/shared/components/SearchPicker';
import { UserRow } from '@/shared/components/UserRow';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/userNames';

export interface UserPickerProps extends PickerProps<Person> {
  people: Person[];

  /** Names the list for screen readers. */
  label?: string;
}

/** Picks people. Put it in a modal's body. */
export const UserPicker = ({ people, label = 'People', ...props }: UserPickerProps) => (
  <SearchPicker
    {...props}
    items={people}
    label={label}
    getTag={(user) => ({
      label: getDisplayName(user),
      icon: { type: 'avatar', src: getDefaultAvatarURL(user, 16) },
    })}
    getSearchTexts={(user) => [getDisplayName(user), user.global_name ?? '', getUserTag(user)]}
    renderItem={(user) => <UserRow user={user} />}
  />
);
