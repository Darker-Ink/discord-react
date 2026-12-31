import type { APIGuild } from 'discord-api-types/v10';
import {
  MemberListItem,
  Modal,
  Spinner,
  getUserDisplayName,
  type MemberListItemProps,
  type ModalRenderProps,
} from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';
import styles from './FriendsInServerModal.module.css';

interface Friend extends Pick<MemberListItemProps, 'member' | 'presence'> {
  user: NonNullable<MemberListItemProps['user']>;
}

interface FriendsInServerModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'owner_id'>;

  /** The ones found so far. */
  friends: Friend[];

  isLoading?: boolean;
}

const getCountText = (count: number, isLoading: boolean) => {
  if (!isLoading) {
    return pluralize(count, 'Friend');
  }

  return count === 0 ? 'Friends' : `${count}+ ${count === 1 ? 'Friend' : 'Friends'}`;
};

const getName = ({ user, member }: Friend) => member?.nick || getUserDisplayName(user);

export const FriendsInServerModal = ({ guild, friends, isLoading = false, ...props }: FriendsInServerModalProps) => (
  <Modal {...props} title="Friends in Server" subtitle={`${getCountText(friends.length, isLoading)} in ${guild.name}`}>
    {isLoading && <Spinner />}

    {friends
      .toSorted((a, b) => getName(a).localeCompare(getName(b)))
      .map((friend) => (
        <MemberListItem
          key={friend.user.id}
          {...friend}
          guildId={guild.id}
          isOwner={friend.user.id === guild.owner_id}
          className={styles.friend}
        />
      ))}
  </Modal>
);
