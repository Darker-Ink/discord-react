import { ReactionType, type APIReactionEmoji, type MessageReaction } from 'discord-mana';

export const getReactionKey = ({ emoji, type }: Pick<MessageReaction, 'emoji' | 'type'>) => {
  return `${type}:${emoji.id ?? emoji.name}`;
};

export const getReactionCount = ({ type, count, burstCount }: MessageReaction) => {
  return type === ReactionType.BURST ? burstCount : count;
};

/** `:name:` for custom emoji, and the emoji itself for the others. */
export const getEmojiLabel = ({ id, name }: APIReactionEmoji) => (id ? `:${name}:` : (name ?? ''));
