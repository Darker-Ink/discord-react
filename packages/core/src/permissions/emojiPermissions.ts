import type { APIEmoji } from 'discord-api-types/v10';
import { hasNitroFeature } from '@core/lib';
import type { Member, User } from '@core/types';

export interface EmojiPlace {
  /** The server of the channel. Null in direct messages. */
  guildId: string | null;

  user: User | null;

  /** The user in the server that has the emoji. */
  member: Member | undefined;

  /** The `UseExternalEmojis` permission in the channel. */
  canUseExternal: boolean;
}

/** Whether the user can write a server's emoji in a message. */
export const canUseEmoji = (
  { animated, available, managed, roles = [] }: APIEmoji,
  emojiGuildId: string,
  { guildId, user, member, canUseExternal }: EmojiPlace,
) => {
  if (available === false) {
    return false;
  }

  if (roles.length > 0 && !managed && !roles.some((id) => member?.roles.includes(id))) {
    return false;
  }

  if (animated && !hasNitroFeature(user, 'customEmojis')) {
    return false;
  }

  // Emojis from Twitch work everywhere without Nitro.
  return emojiGuildId === guildId || (canUseExternal && (hasNitroFeature(user, 'customEmojis') || managed === true));
};
