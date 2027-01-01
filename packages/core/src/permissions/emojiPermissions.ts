import type { APIEmoji } from 'discord-api-types/v10';
import { hasNitroFeature } from '@core/lib';
import type { Member, User } from '@core/types';

/**
 * Where an emoji is picked for. `server` is for things that belong to a server, like the tag of a sticker or an answer
 * of its onboarding: only its own emojis can be used there. In a `serverProfile` it's only normal ones.
 */
export type EmojiUse = 'message' | 'reaction' | 'status' | 'server' | 'serverProfile';

/**
 * - `external`: emojis of other servers can't be used here
 * - `custom`: only normal emojis can be used here
 * - `role`: it's only for people with certain roles
 * - `unavailable`: the server lost the boosts it needs for it
 * - `nitro`: needs Nitro
 */
export type EmojiLock = 'external' | 'custom' | 'role' | 'unavailable' | 'nitro';

export interface EmojiPlace {
  /** The server of the channel. Null in direct messages. */
  guildId: string | null;

  user: User | null;

  /** The user in the server that has the emoji. */
  member: Pick<Member, 'roles'> | undefined;

  /** The `UseExternalEmojis` permission in the channel. */
  canUseExternal: boolean;

  /** A message when it's left out. */
  use?: EmojiUse;
}

/** Some emojis are only for people with one of their roles. Nobody else gets to see them. */
export const hasEmojiRole = ({ roles = [] }: APIEmoji, member: Pick<Member, 'roles'> | undefined) => {
  return roles.length === 0 || roles.some((id) => member?.roles.includes(id));
};

/** Why the user can't use a server's emoji. Null when they can. */
export const getEmojiLock = (
  emoji: APIEmoji,
  emojiGuildId: string,
  { guildId, user, member, canUseExternal, use = 'message' }: EmojiPlace,
): EmojiLock | null => {
  const isOwn = emojiGuildId === guildId;
  const hasNitro = hasNitroFeature(user, 'customEmojis');

  if (use === 'serverProfile') {
    return 'custom';
  }

  if (!isOwn && (use === 'server' || !canUseExternal)) {
    return 'external';
  }

  if (!hasEmojiRole(emoji, member)) {
    return 'role';
  }

  if (emoji.available === false) {
    return 'unavailable';
  }

  // Emojis from Twitch work everywhere without Nitro, but not as a status.
  const needsNitro = emoji.animated || (!isOwn && (!emoji.managed || use === 'status'));

  // Who can change the server can use all of its emojis there.
  return needsNitro && !hasNitro && use !== 'server' ? 'nitro' : null;
};

/** Whether the user can write a server's emoji in a message. */
export const canUseEmoji = (emoji: APIEmoji, emojiGuildId: string, place: EmojiPlace) => {
  return getEmojiLock(emoji, emojiGuildId, place) === null;
};

/** Emojis with these locks aren't shown at all. The others are shown with a hint on how to unlock them. */
export const isHiddenEmojiLock = (lock: EmojiLock | null) => {
  return lock === 'external' || lock === 'custom' || lock === 'role';
};
