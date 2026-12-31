import { RelationshipType, type Relationship } from '@discord-react/core';
import { MenuItem } from 'discord-mana';
import { client } from './client';

/**
 * The menu items to add, remove or block someone. Menus read their children, so this can't be a component.
 * The ones that need to be confirmed first don't do anything yet.
 */
export const renderRelationshipItems = (userId: string, relationship: Relationship | undefined) => {
  const type = relationship?.type ?? RelationshipType.None;
  const isFriend = type === RelationshipType.Friend;
  const isBlocked = type === RelationshipType.Blocked;
  const canAdd = type === RelationshipType.None || type === RelationshipType.IncomingRequest;

  return {
    nickname: isFriend && <MenuItem id="nickname" label="Add Friend Nickname" />,

    actions: [
      isFriend && <MenuItem key="remove" id="remove-friend" label="Remove Friend" />,

      canAdd && (
        <MenuItem key="add" id="add-friend" label="Add Friend" action={() => void client.relationships.add(userId)} />
      ),

      <MenuItem key="ignore" id="ignore" label={relationship?.user_ignored ? 'Unignore' : 'Ignore'} />,

      isBlocked ? (
        <MenuItem key="unblock" id="unblock" label="Unblock" action={() => void client.relationships.remove(userId)} />
      ) : (
        <MenuItem key="block" id="block" label="Block" color="danger" />
      ),
    ],
  };
};
