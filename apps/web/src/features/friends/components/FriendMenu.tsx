import { intl, t } from '@discord/i18n';
import { Menu, MenuItem } from 'discord-mana';
import { callUser } from '@/features/direct-calls';
import { removeGameFriend } from '@/features/friends/lib/gameFriends';
import { type Person } from '@/features/friends/lib/people';
import { isProvisional } from '@/shared/lib/names';
import { userModals } from '@/features/users';

interface FriendMenuProps {
  person: Person;
  onClose: () => void;
}

export const FriendMenu = ({ person: { user, game }, onClose }: FriendMenuProps) => (
  <Menu navId="friend-row" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose} onSelect={undefined}>
    {!isProvisional(user) && (
      <>
        <MenuItem
          id="start-video-call"
          label={intl.string(t.START_VIDEO_CALL)}
          action={() => void callUser(user.id, { video: true })}
        />

        <MenuItem id="start-voice-call" label={intl.string(t.START_VOICE_CALL)} action={() => void callUser(user.id)} />
      </>
    )}

    <MenuItem
      id="remove-friend"
      label={intl.string(game ? t.REMOVE_GAME_FRIEND : t.REMOVE_FRIEND)}
      color="danger"
      action={() => void (game ? removeGameFriend.open({ user, game }) : userModals.removeFriend.open({ user }))}
    />
  </Menu>
);
