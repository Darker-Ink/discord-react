import type { Channel, User } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { inviteModals } from '@/features/invites/modals';
import { useInviteItem } from '@/features/user-menu/hooks/useInviteItem';
import { useMentionItem } from '@/features/user-menu/hooks/useMentionItem';
import { usePersonItems } from '@/features/user-menu/hooks/usePersonItems';
import { useRelationshipItems } from '@/features/user-menu/hooks/useRelationshipItems';
import { renderAppsItem } from '@/features/user-menu/lib/renderAppsItem';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { client } from '@/shared/lib/client';

interface GroupUserMenuProps {
  user: User;

  /** Missing outside of a group, like for someone in the friends list. */
  channel?: Channel;

  onClose: () => void;
}

/** What the user can do with someone in a DM or group. */
export const GroupUserMenu = ({ user, channel, onClose }: GroupUserMenuProps) => {
  const person = usePersonItems(user, null);
  const relationship = useRelationshipItems(user);
  const mention = useMentionItem(user);
  const copyId = useCopyIdItem('Copy User ID', user.id);
  const invite = useInviteItem(user, null);
  const currentUser = useCurrentUser();

  const isManaging =
    channel && currentUser?.id === channel.owner_id && channel.recipient_ids?.includes(user.id) === true;

  return (
    <Menu navId="user-context" aria-label="User Settings Actions" onClose={onClose} onSelect={undefined}>
      <MenuGroup>
        {person.profile}
        {mention}
        {person.message}
        {person.call}
        {person.note}
        {relationship.friendNickname}
      </MenuGroup>

      {isManaging && (
        <MenuGroup>
          <MenuItem
            id="remove"
            label="Remove From Group"
            color="danger"
            action={() => void client.privateChannels.removeRecipient(channel.id, user.id)}
          />

          <MenuItem
            id="make-dm-owner"
            label="Make Group Owner"
            color="danger"
            action={() => {
              void inviteModals.transferGroup.open({ channelId: channel.id, owner: currentUser!, newOwner: user });
            }}
          />
        </MenuGroup>
      )}

      <MenuGroup>
        {renderAppsItem()}
        {invite}
        {relationship.friend}
        {relationship.ignore}
        {relationship.block}
      </MenuGroup>

      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};
