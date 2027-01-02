import { canShareVideo } from '@discord/core';
import { runningGames } from '@/features/games';
import { client } from '@/shared/lib/client';
import { isSharing, shareChoice, stopSharing } from './shareScreen';

const findWindow = async (pid: number) => {
  const games = window.desktop?.native?.games;
  const sources = (await window.desktop?.screens.list()) ?? [];

  return sources.find(({ id, kind }) => kind === 'window' && games?.getWindowProcess(id) === pid);
};

/** Shares the game that the user plays in their voice channel, or stops what they share. Does nothing without a game. */
export const toggleGameStream = async () => {
  const channel = client.stores.channels.getState().channels[client.stores.ownVoice.getState().channelId ?? ''];
  const { current: game } = runningGames.getState();

  if (isSharing()) {
    stopSharing();
  } else if (game && channel && canShareVideo(client.stores, client.permissions, channel)) {
    const source = await findWindow(game.pid);

    if (source) {
      await shareChoice({ id: source.id });
    }
  }
};
