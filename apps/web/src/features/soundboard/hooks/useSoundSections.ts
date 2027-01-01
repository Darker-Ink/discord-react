import { DEFAULT_SOUNDS, getSoundSlots, Permissions, type Channel } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { pickSounds, sortSounds, toItems, type SoundSection } from '@/features/soundboard/lib/soundSections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { client } from '@/shared/lib/client';
import { useSounds } from './useSounds';

const MAX_TOP = 3;

/** Everything in the picker, from what the user likes to the sounds of other servers. */
export const useSoundSections = (channel: Channel | null) => {
  const guildId = channel?.guild_id;
  const { isLoading, guild, otherGuilds, sounds, known, favorites, frequent } = useSounds(channel);
  const topIds = useClientStore('topExpressions', (state) => (guildId ? state.sounds[guildId]?.value : undefined));
  const hasNitro = useNitroFeature('customSounds');
  const { can } = useGuildPermissions(guildId ?? '');
  const canAdd = can(Permissions.CreateGuildExpressions);

  useEffect(() => {
    if (guildId) {
      // The section stays away without it.
      client.expressions.loadTopSounds(guildId).catch(() => undefined);
    }
  }, [guildId]);

  const sections = useMemo(() => {
    const own = guildId ? (sounds[guildId] ?? []) : [];

    const defaults: SoundSection = {
      key: 'defaults',
      type: 'defaults',
      items: toItems(sortSounds(sounds[DEFAULT_SOUNDS] ?? [])),
    };

    const result: SoundSection[] = [
      { key: 'favorites', type: 'favorites', items: toItems(favorites) },
      { key: 'frequent', type: 'frequent', items: toItems(frequent) },
    ];

    if (guild) {
      result.unshift({
        key: 'top',
        type: 'top',
        guild,
        items: toItems(pickSounds(own, topIds ?? []).slice(0, MAX_TOP)),
      });

      result.push({
        key: guild.id,
        type: 'guild',
        guild,
        items: [
          ...toItems(sortSounds(own)),
          ...(own.length === 0 || (canAdd && own.length < getSoundSlots(guild))
            ? [{ type: 'add' as const, guild }]
            : []),
        ],
      });
    }

    const others = otherGuilds.map((other): SoundSection => ({
      key: other.id,
      type: 'guild',
      guild: other,
      items: toItems(sortSounds(sounds[other.id] ?? [])),
    }));

    // The ones that the user can't play come last.
    result.push(...(hasNitro ? [...others, defaults] : [defaults, ...others]));

    return result.filter(({ items }) => items.length > 0);
  }, [guildId, guild, otherGuilds, sounds, favorites, frequent, topIds, hasNitro, canAdd]);

  return { sections, known, isLoading };
};
