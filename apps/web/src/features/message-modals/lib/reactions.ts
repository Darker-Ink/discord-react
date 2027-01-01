import { convertSurrogateToName, ReactionType, type APIReactionEmoji, type MessageReaction } from 'discord-mana';

/** One pill under a message: super reactions and normal ones with the same emoji are apart. */
export type ReactionReference = Pick<MessageReaction, 'emoji' | 'type'>;

export const getReactionKey = ({ emoji, type }: ReactionReference) => `${type}:${emoji.id ?? emoji.name}`;

export const getReactionCount = ({ type, count, burstCount }: MessageReaction) => {
  return type === ReactionType.BURST ? burstCount : count;
};

export const getEmojiLabel = ({ id, name }: APIReactionEmoji) => {
  return id ? `:${name}:` : convertSurrogateToName(name ?? '');
};
