import type { APIEmoji, GatewayTypingStartDispatchData } from 'discord-api-types/v10';
import type { Message, TypingStyle } from '@core/types';

export type ReactionEmoji = Pick<APIEmoji, 'id' | 'name' | 'animated'>;

export interface ReactionPayload {
  user_id: string;
  channel_id: string;
  message_id: string;
  guild_id?: string;
  emoji: ReactionEmoji;

  /** A `ReactionType`. */
  type?: number;

  burst?: boolean;
  burst_colors?: string[];

  /** Ours, from before Discord confirmed it. */
  isOptimistic?: boolean;
}

export interface PollVotePayload {
  user_id: string;
  channel_id: string;
  message_id: string;
  guild_id?: string;
  answer_id: number;
}

export interface MessageEvents {
  TYPING_START: GatewayTypingStartDispatchData & { typing_indicator_style?: TypingStyle | null };

  MESSAGE_CREATE: Message;

  /** Embeds arrive as an update with little more than the ids. */
  MESSAGE_UPDATE: Partial<Message> & Pick<Message, 'id' | 'channel_id'>;

  MESSAGE_REACTION_ADD: ReactionPayload;
  MESSAGE_REACTION_REMOVE: ReactionPayload;

  MESSAGE_REACTION_ADD_MANY: {
    channel_id: string;
    message_id: string;
    reactions: { users: string[]; emoji: ReactionEmoji }[];
  };

  MESSAGE_POLL_VOTE_ADD: PollVotePayload;
  MESSAGE_POLL_VOTE_REMOVE: PollVotePayload;

  /** Votes that came close together. */
  MESSAGE_POLL_VOTE_ADD_MANY: {
    channel_id: string;
    message_id: string;
    guild_id?: string;
    votes: { answer_id: number; users: string[] }[];
  };
}
