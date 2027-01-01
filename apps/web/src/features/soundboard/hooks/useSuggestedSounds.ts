import { DEFAULT_SOUNDS, type Channel, type SoundboardSound } from '@discord/core';
import { useMemo } from 'react';
import { sortSounds } from '@/features/soundboard/lib/soundSections';
import { useSoundLock } from './useSoundLock';
import { useSounds } from './useSounds';

const MAX_SUGGESTIONS = 6;

export interface SuggestedSound {
  sound: SoundboardSound;

  /** Why it's here. */
  reason: 'favorite' | 'frequent' | null;
}

/** A few sounds that the user can play: what they like first, then ones of the server and Discord's own. */
export const useSuggestedSounds = (channel: Channel) => {
  const guildId = channel.guild_id;
  const { isLoading, sounds, favorites, frequent } = useSounds(channel);
  const getLock = useSoundLock(channel);

  const suggestions = useMemo(() => {
    const others = [...sortSounds(sounds[guildId ?? ''] ?? []), ...sortSounds(sounds[DEFAULT_SOUNDS] ?? [])];

    const all: SuggestedSound[] = [
      ...favorites.map((sound) => ({ sound, reason: 'favorite' as const })),
      ...frequent.map((sound) => ({ sound, reason: 'frequent' as const })),
      ...others.map((sound) => ({ sound, reason: null })),
    ];

    return all.filter(({ sound }, index) => all.findIndex((other) => other.sound === sound) === index);
  }, [guildId, sounds, favorites, frequent]);

  return {
    isLoading,
    suggestions: suggestions.filter(({ sound }) => getLock(sound) === null).slice(0, MAX_SUGGESTIONS),
  };
};
