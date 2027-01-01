import { Permissions, type Channel, type TypingStyle } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Emoji of other servers need a permission of the person who types. */
const canUseEmojis = (userId: string, channel: Channel, { emojis = [] }: TypingStyle) => {
  const { usableEmojis } = client.stores.expressions.getState();
  const ownIds = new Set(usableEmojis[channel.guild_id ?? '']?.map(({ id }) => id));
  const isExternal = emojis.some(({ custom_emoji_id: id }) => id && !ownIds.has(id));

  return !isExternal || client.permissions.canOtherInChannel(userId, channel, Permissions.UseExternalEmojis);
};

/** How someone who's typing in the channel wants it to look. Null when they didn't change theirs. */
export const useCustomStyle = (channel: Channel, userId: string | undefined): TypingStyle | null => {
  const style = useClientStore('typing', ({ styles }) => (userId ? styles[userId] : undefined)) ?? null;
  const isAllowed = useClientStore('members', () => !style || !userId || canUseEmojis(userId, channel, style));

  return style && !isAllowed ? { ...style, emojis: [] } : style;
};
