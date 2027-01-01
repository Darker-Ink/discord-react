import { StickerType } from 'discord-api-types/v10';
import { DEFAULT_SOUNDS, Permissions } from '@core/constants';
import { hasNitroFeature } from '@core/lib';
import type { SoundboardSound, Sticker, User } from '@core/types';

/**
 * - `external`: ones of other servers can't be used in this channel
 * - `unavailable`: the server lost the boosts it needs for it, or the user isn't in the server
 * - `nitro`: needs Nitro
 */
export type ExpressionLock = 'external' | 'unavailable' | 'nitro';

export interface ExpressionPlace {
  /** The server of the channel. Null in direct messages. */
  guildId: string | null;

  user: User | null;

  /** The `UseExternalStickers` or `UseExternalSounds` permission in the channel. */
  canUseExternal: boolean;
}

/** Why the user can't send a sticker. Null when they can. `isMember` is whether they're in the sticker's server. */
export const getStickerLock = (
  sticker: Sticker,
  isMember: boolean,
  { guildId, user, canUseExternal }: ExpressionPlace,
): ExpressionLock | null => {
  if (sticker.type === StickerType.Standard) {
    return null;
  }

  if (!isMember || sticker.available === false) {
    return 'unavailable';
  }

  if (sticker.guild_id === guildId) {
    return null;
  }

  if (!canUseExternal) {
    return 'external';
  }

  return hasNitroFeature(user, 'customStickers') ? null : 'nitro';
};

/** Why the user can't play a sound in a voice channel. Null when they can. `isPremium` is for the ones for Nitro. */
export const getSoundLock = (
  sound: SoundboardSound,
  { guildId, user, canUseExternal }: ExpressionPlace,
  isPremium = false,
): ExpressionLock | null => {
  const hasNitro = hasNitroFeature(user, 'customSounds');

  if (sound.guild_id === DEFAULT_SOUNDS) {
    return isPremium && !hasNitro ? 'nitro' : null;
  }

  if (!sound.available) {
    return 'unavailable';
  }

  if (sound.guild_id === guildId) {
    return null;
  }

  if (!canUseExternal) {
    return 'external';
  }

  return hasNitro ? null : 'nitro';
};

/** Whether the user can change or delete an emoji, sticker or sound. People can always change what they made. */
export const canEditExpression = (permissions: bigint, authorId: string | undefined, userId: string) => {
  return Boolean(
    permissions & Permissions.ManageGuildExpressions ||
    (authorId === userId && permissions & Permissions.CreateGuildExpressions),
  );
};
