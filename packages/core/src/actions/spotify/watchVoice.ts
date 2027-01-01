import type { ActionContext } from '@core/actions/context';
import { SECOND } from '@core/constants';
import { createTimer } from '@core/spotify/createTimer';
import { isSpeaking } from '@core/stores/speaking';
import { getSpotifyPlaying } from '@core/stores/spotify';

/** Spotify doesn't want its music in calls, so this is how long someone can send sound while it plays. */
const LONGEST_SPEECH = 30 * SECOND;

/** Short breaks don't end it. */
const LONGEST_BREAK = 100;

/** Pauses the music when the user talks for long in a voice channel. */
export const watchVoice = ({ stores, dispatcher }: ActionContext, pause: () => Promise<void>) => {
  const speechTimer = createTimer();
  const breakTimer = createTimer();

  const pauseForVoice = () => {
    void pause()
      .then(() => dispatcher.dispatch('SPOTIFY_VOICE_PAUSE_CHANGE', { isPaused: true }))
      .catch(() => undefined);
  };

  const update = () => {
    const userId = stores.currentUser.getState().user?.id ?? '';
    const isInChannel = stores.ownVoice.getState().channelId !== null;
    const isPlaying = getSpotifyPlaying(stores.spotify.getState()) !== null;

    if (isInChannel && isPlaying && isSpeaking(stores.speaking.getState(), userId)) {
      breakTimer.stop();
      speechTimer.startOnce(LONGEST_SPEECH, pauseForVoice);
    } else {
      breakTimer.startOnce(LONGEST_BREAK, speechTimer.stop);
    }
  };

  stores.speaking.subscribe(update);
  stores.ownVoice.subscribe(update);
  stores.spotify.subscribe(update);
};
