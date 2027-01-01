import { ReactionType } from '@core/constants';
import type { ReactionEmoji, ReactionPayload } from '@core/events';
import type { Message, Reaction } from '@core/types';

/** The name of a custom emoji can change, so only its id counts. */
export const isSameEmoji = (a: ReactionEmoji, b: ReactionEmoji) => {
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

  /** Of a super reaction. */
  colors?: string[];

  /** Between two people nobody else can react, so more than one from the other person is a repeat. */
  isDirect: boolean;
}

const changeCount = (reaction: Reaction, { amount, isMe, isBurst, colors }: ReactionChange): Reaction => {
  const { burst, normal } = reaction.count_details;

  return {
    ...reaction,
    count: reaction.count + amount,
    count_details: {
      burst: isBurst ? burst + amount : burst,
      normal: isBurst ? normal : normal + amount,
    },
    burst_colors: reaction.burst_colors?.length ? reaction.burst_colors : (colors ?? []),
    ...(isMe && { [isBurst ? 'me_burst' : 'me']: amount > 0 }),
  };
};

/** Events can come for something that's already counted. */
const isKnown = (reaction: Reaction | undefined, { isMe, isBurst, amount, isDirect }: ReactionChange) => {
  const isAdding = amount > 0;

  if (!reaction) {
    return !isAdding;
  }

  const hasMine = isBurst ? reaction.me_burst : reaction.me;

  // The user's own reactions show right away, so they were already counted when Discord confirms them.
  if (isMe) {
    return hasMine === isAdding;
  }

  const { burst, normal } = reaction.count_details;
  const theirs = (isBurst ? burst : normal) - Number(hasMine);

  return isAdding ? isDirect && theirs > 0 : theirs <= 0;
};

const changeReaction = (message: Message, change: ReactionChange): Message => {
  const reactions = message.reactions ?? [];
  const reaction = reactions.find(({ emoji }) => isSameEmoji(change.emoji, emoji));

  if (isKnown(reaction, change)) {
    return message;
  }

  const changed = changeCount(reaction ?? createReaction(change.emoji), change);

  const next = reaction ? reactions.map((other) => (other === reaction ? changed : other)) : [...reactions, changed];

  return { ...message, reactions: next.filter(({ count }) => count > 0) };
};

export interface ReactionContext {
  viewerId: string | undefined;

  /** Whether it's a DM with one person. */
  isDirect: boolean;
}

/** `amount` is 1 to add the reaction and -1 to remove it. */
export const applyReaction = (
  message: Message,
  {
    emoji,
    user_id: userId,
    type,
    burst,
    burst_colors: colors,
    isOptimistic,
  }: Omit<ReactionPayload, 'channel_id' | 'message_id'>,
  amount: 1 | -1,
  { viewerId, isDirect }: ReactionContext,
) => {
  const kind = type ?? (burst ? ReactionType.Super : ReactionType.Normal);

  // There are kinds that aren't counted, like the sound of a soundboard.
  if (kind !== ReactionType.Normal && kind !== ReactionType.Super) {
    return message;
  }

  const isMe = userId === viewerId;

  // Nothing says whose reactions are counted already, so someone else's would be counted again once Discord confirms it.
  if (isOptimistic && !isMe) {
    return message;
  }

  return changeReaction(message, {
    emoji,
    amount,
    colors,
    isDirect,
    isMe,
    isBurst: kind === ReactionType.Super,
  });
};

export const removeEmoji = (message: Message, removed: ReactionEmoji): Message => ({
  ...message,
  reactions: message.reactions?.filter(({ emoji }) => !isSameEmoji(removed, emoji)),
});
