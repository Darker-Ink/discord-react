import type { User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Menu, MenuItem } from 'discord-mana';
import { userModals } from '@/features/users';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';

interface FriendMenuProps {
  user: User;
  onClose: () => void;
}

export const FriendMenu = ({ user, onClose }: FriendMenuProps) => (
  <Menu navId="friend-row" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose} onSelect={undefined}>
    <MenuItem id="start-video-call" label={intl.string(t.START_VIDEO_CALL)} action={notBuiltYet} />
    <MenuItem id="start-voice-call" label={intl.string(t.START_VOICE_CALL)} action={notBuiltYet} />

    <MenuItem
      id="remove-friend"
      label={intl.string(t.REMOVE_FRIEND)}
      color="danger"
      action={() => void userModals.removeFriend.open({ user })}
    />
  </Menu>
);
