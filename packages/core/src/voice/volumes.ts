import type { PreloadedUserSettings_AudioContextSetting, PreloadedUserSettings } from 'discord-protos';
import { DEFAULT_VOLUME } from '@core/constants';
import type { RtcKind } from '@core/types';

/** How loud the user wants someone to be. */
export interface UserVolume {
  /** In percent. Apps can go up to 200, but browsers play everything from 100 on the same. */
  volume: number;

  isMuted: boolean;

  /** Only the sounds that they play from the soundboard. */
  isSoundboardMuted: boolean;
}

/** What's closer to the default than this counts as the default. */
const TOLERANCE = 1;

/** Discord forgets the ones that weren't changed for the longest time. */
const MAX_SAVED = 300;

export const getKindOfVolume = (kind: RtcKind) => (kind === 'voice' ? 'user' : 'stream');

/** It's the same on all devices of the user, because it's in the synced settings. */
export const getUserVolume = (settings: PreloadedUserSettings | null, kind: RtcKind, userId: string): UserVolume => {
  const saved = settings?.audioContextSettings?.[getKindOfVolume(kind)][userId];

  return {
    volume: saved?.volume ?? DEFAULT_VOLUME[kind],
    isMuted: saved?.muted ?? false,
    isSoundboardMuted: saved?.soundboardMuted ?? false,
  };
};

type SavedVolumes = Record<string, PreloadedUserSettings_AudioContextSetting>;

const removeOldest = (saved: SavedVolumes) => {
  const userIds = Object.keys(saved).sort((a, b) => Number(saved[b].modifiedAt - saved[a].modifiedAt));

  for (const userId of userIds.slice(MAX_SAVED)) {
    delete saved[userId];
  }
};

/** Changes a copy of the settings. Someone with nothing special isn't kept in there. */
export const changeSavedVolume = (
  saved: SavedVolumes,
  kind: RtcKind,
  userId: string,
  { volume, isMuted, isSoundboardMuted }: Partial<UserVolume>,
) => {
  const old = saved[userId];
  const usual = DEFAULT_VOLUME[kind];
  const wanted = volume ?? old?.volume ?? usual;

  const next: PreloadedUserSettings_AudioContextSetting = {
    volume: Math.abs(wanted - usual) < TOLERANCE ? usual : wanted,
    muted: isMuted ?? old?.muted ?? false,
    soundboardMuted: isSoundboardMuted ?? old?.soundboardMuted ?? false,
    soundboardMutedUntilMs: old?.soundboardMutedUntilMs ?? 0n,
    modifiedAt: BigInt(Date.now()),
  };

  if (next.volume === usual && !next.muted && !next.soundboardMuted) {
    delete saved[userId];
  } else {
    saved[userId] = next;
    removeOldest(saved);
  }
};
