import type { OutputSettings } from '@core/voice/media/types';
import type { NativeConnection } from './types';

interface User {
  audioSsrc: number;
  videoSsrc: number;
  output: OutputSettings;
}

const toNativeUser = (id: string, { audioSsrc, videoSsrc, output }: User) => ({
  id,
  ssrc: audioSsrc,
  videoSsrc,
  videoSsrcs: videoSsrc > 0 ? [videoSsrc] : [],
  rtxSsrc: videoSsrc > 0 ? videoSsrc + 1 : 0,
  mute: output.isMuted,
  volume: output.volume,
});

/** Everyone that the module plays. It doesn't take them before it's connected. */
export const createNativeUsers = (connection: NativeConnection, getOutput: (userId: string) => OutputSettings) => {
  const users = new Map<string, User>();
  let isStarted = false;

  return {
    start: () => {
      isStarted = true;
      connection.mergeUsers([...users].map(([id, user]) => toNativeUser(id, user)));
    },

    /** A video of null keeps the one that was there. */
    set: (userId: string, audioSsrc: number, videoSsrc: number | null) => {
      const old = users.get(userId);

      // They don't say it again when only their video changes.
      const ssrc = audioSsrc || old?.audioSsrc || 0;
      const user = { audioSsrc: ssrc, videoSsrc: videoSsrc ?? old?.videoSsrc ?? 0, output: getOutput(userId) };

      if (old?.audioSsrc === user.audioSsrc && old.videoSsrc === user.videoSsrc) {
        return;
      }

      users.set(userId, user);

      if (isStarted) {
        connection.mergeUsers([toNativeUser(userId, user)]);
      }
    },

    remove: (userId: string) => {
      if (users.delete(userId) && isStarted) {
        connection.destroyUser(userId);
      }
    },

    /** Volumes changed. */
    update: () => {
      for (const [userId, user] of users) {
        const { volume, isMuted } = getOutput(userId);

        if (isStarted && volume !== user.output.volume) {
          connection.setLocalVolume(userId, volume);
        }

        if (isStarted && isMuted !== user.output.isMuted) {
          connection.setLocalMute(userId, isMuted);
        }

        user.output = { volume, isMuted };
      }
    },
  };
};
