import { getUserDisplayName, openConfirmModal, type APIProfileUser } from 'discord-mana';
import { client } from '@/shared/lib/client';

export const addFriend = ({ id }: APIProfileUser) => client.relationships.add(id);

export const confirmRemoveFriend = (user: APIProfileUser) => {
  const name = getUserDisplayName(user);

  openConfirmModal({
    title: `Remove '${name}'`,
    subtitle: `Are you sure you want to permanently remove ${name} from your friends?`,
    confirmText: 'Remove Friend',
    onConfirm: () => client.relationships.remove(user.id),
  });
};

export const confirmBlock = (user: APIProfileUser) => {
  const name = getUserDisplayName(user);

  openConfirmModal({
    title: `Block '${name}'`,
    subtitle: `Are you sure you want to block ${name}? Blocking this user will also remove them from your friends list.`,
    confirmText: 'Block',
    onConfirm: () => client.relationships.block(user.id),
  });
};
