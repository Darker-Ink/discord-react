import { isSpotifyActivity, Permissions, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useLocation } from 'wouter';
import type { Party } from '@/features/active-now/lib/parties';
import { openConversation } from '@/features/dms';
import { useSpotifyItems } from '@/features/spotify';
import { joinVoice, watchStream } from '@/features/voice';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getPlainStatus } from '@/shared/lib/getPlainStatus';
import styles from './PartyMenu.module.css';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { openFullProfile } from '@/features/user-profile';
import { getLastChannel } from '@/shared/lib/lastChannels';
import { getDisplayName } from '@/shared/lib/names';
import { getChannelPath } from '@/shared/lib/routes';

const PersonAvatar = ({ user }: { user: User }) => (
  <UserAvatar user={useVisibleUser(user)} size={AvatarSizes.SIZE_24} status={getPlainStatus(usePresence(user.id))} />
);

interface PartyMenuProps {
  party: Party;
  onClose: () => void;
}

/** Ways to join in, from a click on a card. */
export const PartyMenu = ({ party: { users, friends, voice, streamers, games }, onClose }: PartyMenuProps) => {
  const [, navigate] = useLocation();
  const { can } = usePermissions(voice?.channel.id);
  const spotify = useSpotifyItems(friends[0], null);
  const hasMusic = games.some(({ activity }) => isSpotifyActivity(activity));

  return (
    <Menu navId="active-now" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose} onSelect={undefined}>
      <MenuGroup>
        {users.length === 1 && (
          <MenuItem id="message" label={intl.string(t.SEND_DM)} action={() => void openConversation(friends[0].id)} />
        )}

        {voice && (
          <MenuItem
            id="join-voice"
            label={intl.string(t.ACTIVITY_FEED_NOW_PLAYING_ACTION_JOIN_CHANNEL)}
            disabled={!can(Permissions.Connect)}
            action={() => void joinVoice(voice.channel)}
          />
        )}

        {voice && (
          <MenuItem
            id="go-to-server"
            label={intl.string(t.ACTIVITY_FEED_NOW_PLAYING_ACTION_GO_TO_SERVER)}
            action={() => navigate(getChannelPath(voice.guild.id, getLastChannel(voice.guild.id)))}
          />
        )}

        {voice &&
          streamers.map((user) => (
            <MenuItem
              key={user.id}
              id={`watch-${user.id}`}
              label={intl.formatToPlainString(t.WATCH_USER_STREAM, { streamerName: getDisplayName(user) })}
              action={() => void watchStream(voice.channel, user.id)}
            />
          ))}

        {hasMusic && spotify.music}
      </MenuGroup>

      <MenuGroup>
        {users.map((user) => (
          <MenuItem
            key={user.id}
            id={`profile-${user.id}`}
            label={
              <span className={styles.person}>
                <PersonAvatar user={user} />
                {getDisplayName(user)}
              </span>
            }
            action={() => openFullProfile(user)}
          />
        ))}
      </MenuGroup>
    </Menu>
  );
};
