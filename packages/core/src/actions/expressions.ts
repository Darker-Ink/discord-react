import type { APIEmoji, APIGuild, APIUser } from 'discord-api-types/v10';
import { DAY, DEFAULT_SOUNDS, ENTRANCE_ANIMATIONS, HOUR, Opcode, Routes, VoiceEffectAnimation } from '@core/constants';
import type { SoundCatalog } from '@core/stores';
import type { SoundboardSound, Sticker, StickerPack } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

export interface NewEmoji {
  name: string;

  /** A data URI. */
  image: string;

  /** Who can use it. Everyone when it's empty. */
  roleIds?: string[];
}

export interface StickerDetails {
  name: string;
  description: string;

  /** The name of a normal emoji, or the id of one of the server's. */
  tags: string;
}

export interface SoundDetails {
  name: string;

  /** From 0 to 1. */
  volume: number;

  /** One of the server's emojis, or the character of a normal one. */
  emojiId?: string | null;

  emojiName?: string | null;
}

/** Where an emoji in a message is from. */
export type EmojiSource =
  | { type: 'GUILD'; guild: SourceGuild | null }
  | { type: 'APPLICATION'; application: { id: string; name: string } | null }
  | { type: 'PACK'; pack: { id: string; name: string } | null };

/** A public server that the user may not be in. */
export type SourceGuild = Pick<APIGuild, 'id' | 'name' | 'icon' | 'description' | 'features' | 'premium_tier'> & {
  emojis?: APIEmoji[];
  premium_subscription_count?: number;
  approximate_member_count?: number | null;
  approximate_presence_count?: number | null;
};

const toSoundBody = ({ name, volume, emojiId, emojiName }: Partial<SoundDetails>) => ({
  name,
  volume,
  emoji_id: emojiId,
  emoji_name: emojiId ? null : emojiName,
});

/** They come without the id that stands for no server. */
const toGlobalSounds = (sounds: SoundboardSound[]) => {
  return sounds.map((sound) => ({ ...sound, guild_id: DEFAULT_SOUNDS }));
};

/** A single key, for what there's only one of. */
const ALL = 'all';

/** Emojis, stickers and sounds. Changes to those of a server arrive in the stores with events. */
export const createExpressionActions = (context: ActionContext) => {
  const { rest, gateway, dispatcher, stores } = context;

  const createTopLoader = (kind: 'emojis' | 'sounds', request: (guildId: string) => Promise<string[]>) => {
    return createLoader<string[]>(context, {
      get: (guildId) => stores.topExpressions.getState()[kind][guildId],
      set: (guildId, ids) => dispatcher.dispatch('TOP_EXPRESSIONS_CHANGE', { kind, guildId, ids }),
      request,
      maxAge: DAY,
    });
  };

  const loadPacks = createLoader<StickerPack[]>(context, {
    get: () => stores.stickerPacks.getState().packs,
    set: (_key, packs) => dispatcher.dispatch('STICKER_PACKS_CHANGE', { packs }),

    request: async () => {
      const { locale } = stores.userSettings.getState().settings?.localization ?? {};

      const { sticker_packs: packs } = await rest.get<{ sticker_packs: StickerPack[] }>(
        Routes.expressions.stickerPacks,
        { query: { locale: locale?.value || 'en-US' } },
      );

      return packs;
    },

    maxAge: HOUR,
  });

  const loadCatalog = createLoader<SoundCatalog>(context, {
    get: () => stores.sounds.getState().catalog,
    set: (_key, catalog) => dispatcher.dispatch('SOUND_CATALOG_CHANGE', { catalog }),

    request: async () => {
      const catalog = await rest.get<SoundCatalog>(Routes.expressions.soundCatalog);

      return {
        default_sounds: toGlobalSounds(catalog.default_sounds),
        premium_sounds: toGlobalSounds(catalog.premium_sounds),
      };
    },
  });

  /** Servers that were asked about in this session. */
  const requestedSounds = new Set<string>();

  const requestSounds = (guildIds: string[]) => {
    const missing = guildIds.filter((id) => !requestedSounds.has(id) && id in stores.guilds.getState().guilds);

    if (missing.length > 0) {
      missing.forEach((id) => requestedSounds.add(id));
      gateway.send(Opcode.RequestSoundboardSounds, { guild_ids: missing });
    }
  };

  // They may have changed while the client was away.
  dispatcher.subscribe('READY', () => {
    const known = [...requestedSounds];

    requestedSounds.clear();
    requestSounds(known);
  });

  dispatcher.subscribe('LOGOUT', () => requestedSounds.clear());
  dispatcher.subscribe('GUILD_DELETE', ({ id }) => requestedSounds.delete(id));

  /** Stickers that are being asked about, or that don't exist. */
  const requestedStickers = new Map<string, Promise<Sticker | null>>();

  const findSticker = (stickerId: string): Sticker | undefined => {
    return stores.expressions.getState().stickers[stickerId] ?? stores.stickerPacks.getState().stickers[stickerId];
  };

  const requestSticker = async (stickerId: string) => {
    try {
      const sticker = await rest.get<Sticker>(Routes.expressions.sticker(stickerId));

      dispatcher.dispatch('STICKERS_LOADED', { stickers: [sticker] });

      return sticker;
    } catch {
      return null;
    }
  };

  return {
    /** Loads the sounds of all servers and Discord's own. They arrive in the `sounds` store. */
    loadSounds: () => {
      requestSounds(Object.keys(stores.guilds.getState().guilds));

      return loadCatalog(ALL);
    },

    /** Plays a sound for everyone in a voice channel. The user has to be in it. */
    playSound: (channelId: string, sound: SoundboardSound) => {
      return rest.post(Routes.channels.playSound(channelId), {
        body: {
          sound_id: sound.sound_id,
          emoji_id: sound.emoji_id,
          emoji_name: sound.emoji_name ?? stores.expressions.getState().emojis[sound.emoji_id ?? '']?.name,
          source_guild_id: sound.guild_id === DEFAULT_SOUNDS ? undefined : sound.guild_id,
        },
      });
    },

    /** Plays the user's entrance sound for the others in the voice channel. Discord knows which one it is. */
    playEntranceSound: (channelId: string) => {
      return rest.post(Routes.channels.playEntranceSound(channelId), {
        body: {
          animation_type: VoiceEffectAnimation.Premium,
          animation_id: ENTRANCE_ANIMATIONS[Math.floor(Math.random() * ENTRANCE_ANIMATIONS.length)],
        },
      });
    },

    /** Discord's own stickers. */
    loadStickerPacks: () => loadPacks(ALL),

    /** One that may not be in the picker anymore. */
    loadStickerPack: (packId: string) => rest.get<StickerPack>(Routes.expressions.stickerPack(packId)),

    /** Finds any sticker, like one in a message from a server that the user isn't in. Null when it's gone. */
    loadSticker: (stickerId: string): Promise<Sticker | null> => {
      const known = findSticker(stickerId);

      if (known) {
        return Promise.resolve(known);
      }

      const running = requestedStickers.get(stickerId) ?? requestSticker(stickerId);

      requestedStickers.set(stickerId, running);

      return running;
    },

    /** Where an emoji is from, for the popup about it. Null when that's not public. */
    loadEmojiSource: (emojiId: string): Promise<EmojiSource | null> => {
      return rest.get<EmojiSource>(Routes.expressions.emojiSource(emojiId)).catch(() => null);
    },

    /** The server of a sticker. Throws when that's not public. */
    loadStickerGuild: (stickerId: string) => rest.get<SourceGuild>(Routes.expressions.stickerGuild(stickerId)),

    /** What's used the most in a server. */
    loadTopEmojis: createTopLoader('emojis', async (guildId) => {
      const { items } = await rest.get<{ items: { emoji_id: string; emoji_rank: number }[] }>(
        Routes.expressions.topEmojis(guildId),
      );

      return items.sort((a, b) => a.emoji_rank - b.emoji_rank).map(({ emoji_id: id }) => id);
    }),

    loadTopSounds: createTopLoader('sounds', async (guildId) => {
      const { items } = await rest.get<{ items: { sound_id: string; sound_rank: number }[] }>(
        Routes.expressions.topSounds(guildId),
      );

      return items.sort((a, b) => a.sound_rank - b.sound_rank).map(({ sound_id: id }) => id);
    }),

    /** Gets who made each emoji. It's `user` of the server's emojis then. */
    loadEmojiAuthors: async (guildId: string) => {
      const emojis = await rest.get<(APIEmoji & { user?: APIUser })[]>(Routes.expressions.emojis(guildId));

      dispatcher.dispatch('GUILD_EMOJIS_UPDATE', { guild_id: guildId, emojis });
    },

    loadStickerAuthors: async (guildId: string) => {
      const stickers = await rest.get<Sticker[]>(Routes.expressions.stickers(guildId));

      dispatcher.dispatch('GUILD_STICKERS_UPDATE', { guild_id: guildId, stickers });
    },

    createEmoji: (guildId: string, { name, image, roleIds }: NewEmoji) => {
      return rest.post<APIEmoji>(Routes.expressions.emojis(guildId), { body: { name, image, roles: roleIds } });
    },

    updateEmoji: (guildId: string, emojiId: string, { name, roleIds }: Partial<Omit<NewEmoji, 'image'>>) => {
      return rest.patch<APIEmoji>(Routes.expressions.emoji(guildId, emojiId), { body: { name, roles: roleIds } });
    },

    /** With a replacement, messages show the new emoji where the old one was. */
    deleteEmoji: (guildId: string, emojiId: string, replacementId?: string) => {
      return rest.delete(Routes.expressions.emoji(guildId, emojiId), {
        body: replacementId ? { replaced_by: replacementId } : undefined,
      });
    },

    createSticker: (guildId: string, file: File, { name, description, tags }: StickerDetails) => {
      const form = new FormData();

      form.append('name', name);
      form.append('tags', tags);
      form.append('description', description);
      form.append('file', file);

      return rest.post<Sticker>(Routes.expressions.stickers(guildId), { body: form });
    },

    updateSticker: (guildId: string, stickerId: string, details: Partial<StickerDetails>) => {
      return rest.patch<Sticker>(Routes.expressions.guildSticker(guildId, stickerId), { body: details });
    },

    deleteSticker: (guildId: string, stickerId: string) => {
      return rest.delete(Routes.expressions.guildSticker(guildId, stickerId));
    },

    /** `sound` is a data URI with an MP3 or Ogg file. */
    createSound: (guildId: string, sound: string, details: SoundDetails) => {
      return rest.post<SoundboardSound>(Routes.expressions.sounds(guildId), {
        body: { ...toSoundBody(details), sound },
      });
    },

    updateSound: (guildId: string, soundId: string, details: Partial<SoundDetails>) => {
      return rest.patch<SoundboardSound>(Routes.expressions.sound(guildId, soundId), { body: toSoundBody(details) });
    },

    deleteSound: (guildId: string, soundId: string) => rest.delete(Routes.expressions.sound(guildId, soundId)),
  };
};
