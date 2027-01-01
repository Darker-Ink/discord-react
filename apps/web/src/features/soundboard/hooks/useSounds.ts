import { DEFAULT_SOUNDS, getFavorites, Permissions, type Channel, type SoundboardSound } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { useOrderedGuilds } from '@/features/guild-list';
import { pickSounds } from '@/features/soundboard/lib/soundSections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

const MAX_FREQUENT = 3;

const NONE: SoundboardSound[] = [];

/** All sounds that the picker of a channel knows, or all of the user's without one, and which of them the user likes. */
export const useSounds = (channel: Channel | null) => {
  const guildId = channel?.guild_id;
  const sounds = useClientStore('sounds', (state) => state.sounds);
  const isLoading = useClientStore('sounds', ({ catalog }) => catalog.value === undefined && catalog.isLoading);
  const guilds = useOrderedGuilds();
  const frecency = useClientStore('userSettings', (state) => state.frecency);
  const frequentIds = useFrequentKeys('sound');
  const { can } = usePermissions(channel?.id);
  const canUseExternal = !guildId || can(Permissions.UseExternalSounds);

  useEffect(() => void client.expressions.loadSounds(), []);

  return useMemo(() => {
    const own = guilds.filter((guild) => guild.id === guildId);
    const others = canUseExternal ? guilds.filter((guild) => guild.id !== guildId) : [];

    const known = [...[...own, ...others].map((guild) => guild.id), DEFAULT_SOUNDS].flatMap(
      (other) => sounds[other] ?? NONE,
    );

    const favoriteIds = getFavorites(frecency, 'sound');

    return {
      isLoading,
      guild: own[0],
      otherGuilds: others,
      sounds,
      known,
      favoriteIds,
      favorites: pickSounds(known, favoriteIds),

      frequent: pickSounds(
        known,
        frequentIds.filter((soundId) => !favoriteIds.includes(soundId)),
      ).slice(0, MAX_FREQUENT),
    };
  }, [sounds, isLoading, guilds, frecency, frequentIds, guildId, canUseExternal]);
};
