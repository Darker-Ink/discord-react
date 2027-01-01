import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import {
  MemberListItem,
  Modal,
  Spinner,
  getUserDisplayName,
  type MemberListItemProps,
  type ModalRenderProps,
} from 'discord-mana';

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

const getName = ({ user, member }: Friend) => member?.nick || getUserDisplayName(user);

export const FriendsInServerModal = ({ guild, friends, isLoading = false, ...props }: FriendsInServerModalProps) => (
  <Modal
    {...props}
    title={intl.string(t.GUILD_FRIENDS)}
    subtitle={intl.formatToPlainString(
      isLoading ? t.GUILD_FRIENDS_MODAL_HEADER_LOADING : t.GUILD_FRIENDS_MODAL_HEADER,
      { guildName: guild.name, numFriends: friends.length },
    )}
  >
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
