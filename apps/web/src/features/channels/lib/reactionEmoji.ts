import type { APIGuildForumDefaultReactionEmoji } from 'discord-api-types/v10';
import type { EmojiPickerSelectedEmoji } from 'discord-mana';

/** An emoji that was picked, the way forums keep it. */
export const toReactionEmoji = ({ id, name }: EmojiPickerSelectedEmoji): APIGuildForumDefaultReactionEmoji => {
  return id ? { emoji_id: id, emoji_name: null } : { emoji_id: null, emoji_name: name };
};
