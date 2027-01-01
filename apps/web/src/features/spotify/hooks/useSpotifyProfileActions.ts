import type { Activity } from '@discord/core';
import type { UserProfileActions } from 'discord-mana';
import { useMemo } from 'react';
import { describeListenAlong, describePlay, getPlayLabel } from '@/features/spotify/lib/describeListening';
import { getListening } from '@/features/spotify/lib/getListening';
import { openOnSpotify } from '@/features/spotify/lib/openOnSpotify';
import { listenAlong, playOnSpotify } from '@/features/spotify/lib/playing';
import { getDisplayName } from '@/shared/lib/names';
import { useSpotifyViewer } from './useSpotifyViewer';

type SpotifyProfileActions = Pick<
  UserProfileActions,
  'onOpenSpotify' | 'onPlayOnSpotify' | 'onListenAlong' | 'getSpotifyButtonState'
>;

/** What the buttons and links of someone's music do on their profile. */
export const useSpotifyProfileActions = (): SpotifyProfileActions => {
  const viewer = useSpotifyViewer();

  return useMemo(
    () => ({
      onOpenSpotify: (target) => void openOnSpotify(target),
      onPlayOnSpotify: (activity, user) => playOnSpotify(user.id, activity as Activity),
      onListenAlong: (activity, user) => listenAlong(user.id, activity as Activity),

      getSpotifyButtonState: (button, activity, user) => {
        const listening = getListening(viewer, user.id, activity as Activity);

        return button === 'play'
          ? {
              label: getPlayLabel(viewer.hasAccount),
              tooltip: describePlay(listening),
              disabled: !listening.canPlay,
            }
          : {
              tooltip: describeListenAlong(listening, getDisplayName(user)),
              disabled: !listening.canListenAlong,
            };
      },
    }),
    [viewer],
  );
};
