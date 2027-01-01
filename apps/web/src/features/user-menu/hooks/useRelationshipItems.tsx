import { RelationshipType, type User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuItem } from 'discord-mana';
import { useState } from 'react';
import { addFriend, unblockUser, unignoreUser, userModals } from '@/features/users';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

const getFriendLabel = (type: number, isSent: boolean) => {
  if (isSent) {
    return t.ADD_FRIEND_BUTTON_AFTER;
  }

  return type === RelationshipType.IncomingRequest ? t.ACCEPT_FRIEND_REQUEST : t.ADD_FRIEND;
};

/** The items to befriend, ignore or block someone. Menus read their children, so they can't be components. */
export const useRelationshipItems = (user: User) => {
  const [isSent, setIsSent] = useState(false);
  const isSelf = useCurrentUser()?.id === user.id;
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[user.id]);
  const type = relationship?.type ?? RelationshipType.None;
  const isFriend = type === RelationshipType.Friend;
  const isBlocked = type === RelationshipType.Blocked;
  const isIgnored = relationship?.user_ignored === true;
  const nick = relationship?.nickname;

  const befriend = async () => setIsSent(await addFriend(user));

  const friendItem = isFriend ? (
    <MenuItem
      id="remove-friend"
      label={intl.string(t.REMOVE_FRIEND)}
      action={() => void userModals.removeFriend.open({ user })}
    />
  ) : (
    <MenuItem
      id="add-friend"
      label={intl.string(getFriendLabel(type, isSent))}
      disabled={isBlocked || isSent}
      action={() => void befriend()}
    />
  );

  const ignoreItem = isIgnored ? (
    <MenuItem id="ignore" label={intl.string(t.UNIGNORE)} action={() => void unignoreUser(user)} />
  ) : (
    <MenuItem id="ignore" label={intl.string(t.IGNORE)} action={() => void userModals.ignore.open({ user })} />
  );

  const blockItem = isBlocked ? (
    <MenuItem id="block" label={intl.string(t.UNBLOCK)} action={() => void unblockUser(user)} />
  ) : (
    <MenuItem
      id="block"
      label={intl.string(t.BLOCK)}
      color="danger"
      action={() => void userModals.block.open({ user, isIgnored })}
    />
  );

  return {
    friendNickname: isFriend && (
      <MenuItem
        id="friend-nickname"
        label={intl.string(nick ? t.CHANGE_FRIEND_NICKNAME : t.ADD_FRIEND_NICKNAME)}
        action={() => void userModals.friendNickname.open({ user: { ...user, nick } })}
      />
    ),

    friend: !isSelf && !user.bot && friendItem,
    ignore: !isSelf && !isBlocked && ignoreItem,
    block: !isSelf && blockItem,
  };
};
