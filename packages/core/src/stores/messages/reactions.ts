import type { ReactionEmoji, ReactionPayload } from '@core/events';
import type { Message, Reaction } from '@core/types';

const isSameEmoji = (a: ReactionEmoji, b: ReactionEmoji) => {
  return a.id ? a.id === b.id : !b.id && a.name === b.name;
};

const createReaction = (emoji: ReactionEmoji): Reaction => ({
  emoji,
  count: 0,
  count_details: { burst: 0, normal: 0 },
  me: false,
  me_burst: false,
  burst_colors: [],
});

interface ReactionChange {
  emoji: ReactionEmoji;

  /** 1 or -1. */
  amount: number;

  isMe: boolean;
  isBurst: boolean;
}

const changeCount = (reaction: Reaction, { amount, isMe, isBurst }: ReactionChange): Reaction => {
  const { burst, normal } = reaction.count_details;

  return {
    ...reaction,
    count: reaction.count + amount,
    count_details: {
      burst: isBurst ? burst + amount : burst,
      normal: isBurst ? normal : normal + amount,
    },
    ...(isMe && { [isBurst ? 'me_burst' : 'me']: amount > 0 }),
  };
};

const changeReaction = (message: Message, change: ReactionChange): Message => {
  const reactions = message.reactions ?? [];
  const reaction = reactions.find(({ emoji }) => isSameEmoji(change.emoji, emoji));
  const hasMine = reaction ? (change.isBurst ? reaction.me_burst : reaction.me) : false;
  const isAdding = change.amount > 0;

  // The user's own reactions show right away, so they were already counted when Discord confirms them.
  if ((change.isMe && hasMine === isAdding) || (!reaction && !isAdding)) {
    return message;
  }

  const changed = changeCount(reaction ?? createReaction(change.emoji), change);

  const next = reaction ? reactions.map((other) => (other === reaction ? changed : other)) : [...reactions, changed];

  return { ...message, reactions: next.filter(({ count }) => count > 0) };
};

/** `amount` is 1 to add the reaction and -1 to remove it. */
export const applyReaction = (
  message: Message,
  { emoji, user_id: userId, burst }: Pick<ReactionPayload, 'emoji' | 'user_id' | 'burst'>,
  amount: 1 | -1,
  viewerId: string | undefined,
) => changeReaction(message, { emoji, amount, isMe: userId === viewerId, isBurst: burst === true });

export const removeEmoji = (message: Message, removed: ReactionEmoji): Message => ({
  ...message,
  reactions: message.reactions?.filter(({ emoji }) => !isSameEmoji(removed, emoji)),
});
