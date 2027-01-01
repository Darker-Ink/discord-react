import { DEFAULT_SOUNDS } from '@core/constants';
import { isEqual, omit, updateKey, type Loadable } from '@core/lib';
import type { SoundboardSound } from '@core/types';
import { createEventStore } from './createEventStore';

/** Discord's own sounds. */
export interface SoundCatalog {
  default_sounds: SoundboardSound[];

  /** Ones for people with Nitro. */
  premium_sounds: SoundboardSound[];
}

export interface SoundsState {
  /** By server id, and `DEFAULT_SOUNDS` for Discord's own. Servers that weren't asked about aren't in here. */
  sounds: Record<string, SoundboardSound[]>;

  catalog: Loadable<SoundCatalog>;
}

const EMPTY: SoundsState = { sounds: {}, catalog: { isLoading: false } };

const setSound = ({ sounds }: SoundsState, sound: SoundboardSound) => ({
  sounds: updateKey(sounds, sound.guild_id, (list) => {
    const known = list.find(({ sound_id: id }) => id === sound.sound_id);

    if (!known) {
      return [...list, sound];
    }

    return isEqual(known, sound) ? list : list.map((other) => (other === known ? sound : other));
  }),
});

const setGuildSounds = (
  { sounds }: SoundsState,
  { guild_id: guildId, soundboard_sounds: list }: { guild_id: string; soundboard_sounds: SoundboardSound[] },
) => ({ sounds: { ...sounds, [guildId]: list.map((sound) => ({ ...sound, guild_id: guildId })) } });

export const createSoundsStore = createEventStore<SoundsState>({
  initialState: EMPTY,
  handlers: {
    READY: ({ sounds }, { guilds }) => {
      const ids = new Set([DEFAULT_SOUNDS, ...guilds.map(({ guild }) => guild.id)]);

      return { sounds: Object.fromEntries(Object.entries(sounds).filter(([id]) => ids.has(id))) };
    },

    SOUND_CATALOG_CHANGE: ({ sounds }, { catalog }) => ({
      catalog,

      sounds: catalog.value
        ? {
            ...sounds,
            [DEFAULT_SOUNDS]: catalog.value.default_sounds.map((sound) => ({ ...sound, guild_id: DEFAULT_SOUNDS })),
          }
        : sounds,
    }),

    SOUNDBOARD_SOUNDS: setGuildSounds,
    GUILD_SOUNDBOARD_SOUNDS_UPDATE: setGuildSounds,
    GUILD_SOUNDBOARD_SOUND_CREATE: setSound,
    GUILD_SOUNDBOARD_SOUND_UPDATE: setSound,

    GUILD_SOUNDBOARD_SOUND_DELETE: ({ sounds }, { guild_id: guildId, sound_id: soundId }) => ({
      sounds: updateKey(sounds, guildId, (list) => list.filter(({ sound_id: id }) => id !== soundId)),
    }),

    GUILD_DELETE: ({ sounds }, { id }) => ({ sounds: omit(sounds, id) }),
    LOGOUT: () => EMPTY,
  },
});
