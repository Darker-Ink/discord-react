import {
  isInParty,
  findSpotifyActivity,
  hasFlag,
  ActivityFlags,
  Permissions,
  type Activity,
  type User,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { describeListenAlong, describePlay, getPlayLabel } from '@/features/spotify/lib/describeListening';
import { getListening } from '@/features/spotify/lib/getListening';
import { listenAlong, playOnSpotify } from '@/features/spotify/lib/playing';
import { sendListenInvite } from '@/features/spotify/lib/sendListenInvite';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { usePresence } from '@/shared/hooks/usePresence';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import { useOwnMusic } from './useOwnMusic';
import { useSpotifyViewer } from './useSpotifyViewer';

const inviteUser = async (userId: string, channelId: string | undefined, music: Activity) => {
  sendListenInvite(channelId ?? (await client.privateChannels.open(userId)), music);
};

/** What someone's menu has for music: an invite to the user's own, and playing theirs. */
export const useSpotifyItems = (user: User, channelId: string | null | undefined) => {
  const viewer = useSpotifyViewer();
  const ownMusic = useOwnMusic();
  const channel = useChannel(channelId);
  const { can } = usePermissions(channelId);
  const activities = usePresence(user.id)?.activities as Activity[] | undefined;
  const music = findSpotifyActivity(activities);

  if (user.id === viewer.userId || (channel && !can(Permissions.SendMessages))) {
    return {};
  }

  const listening = music && getListening(viewer, user.id, music);

  return {
    listenInvite: ownMusic && !isInParty(activities, ownMusic.party?.id) && (
      <MenuItem
        id="invite-to-listen"
        label={intl.string(t.USER_ACTIVITY_ACTION_INVITE_TO_LISTEN_ALONG)}
        subtext={ownMusic.name}
        action={() => void inviteUser(user.id, channel?.id, ownMusic)}
      />
    ),

    music: listening &&
      hasFlag(music.flags, ActivityFlags.Sync) && [
        <MenuItem
          key="play"
          id="spotify-play"
          label={getPlayLabel(viewer.hasAccount)}
          subtext={listening.canPlay ? undefined : describePlay(listening)}
          disabled={!listening.canPlay}
          action={() => void playOnSpotify(user.id, music)}
        />,

        <MenuItem
          key="sync"
          id="spotify-sync"
          label={intl.string(t.ACTIVITY_FEED_NOW_PLAYING_ACTION_LISTEN_ALONG)}
          subtext={listening.canListenAlong ? undefined : describeListenAlong(listening, getDisplayName(user))}
          disabled={!listening.canListenAlong}
          action={() => void listenAlong(user.id, music)}
        />,
      ],
  };
};
