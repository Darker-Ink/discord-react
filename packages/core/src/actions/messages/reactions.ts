import type { ActionContext } from '@core/actions/context';
import { ME, ReactionType, Routes } from '@core/constants';
import type { ReactionEmoji } from '@core/events';
import { getReactorsKey } from '@core/stores';
import type { MessageReference, User } from '@core/types';
import { createUnarchiver } from './unarchive';

/** It doesn't matter when one of these arrives twice. */
const RETRIES = 1;

const DEFAULT_LOCATION = 'Message';

export interface ReactionOptions {
  /** A super reaction. */
  isBurst?: boolean;

  /** Where in the app the user reacted, in Discord's words. On a reaction itself it's `Message`. */
  location?: string;

  /** The colors of the emoji, for the effect until Discord sends its own. */
  colors?: string[];
}

/** As many people as the popout of a reaction names. */
const FIRST_REACTORS = 3;

/** How routes name an emoji. */
const toName = ({ id, name }: ReactionEmoji) => (id ? `${name}:${id}` : (name ?? ''));

export const createReactionActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const unarchive = createUnarchiver(context);

  const getType = ({ isBurst }: ReactionOptions) => (isBurst ? ReactionType.Super : ReactionType.Normal);

  /** Shows the change, and takes it back when Discord doesn't allow it. Then it also rejects. */
  const change = async (
    name: 'MESSAGE_REACTION_ADD' | 'MESSAGE_REACTION_REMOVE',
    message: MessageReference,
    emoji: ReactionEmoji,
    options: ReactionOptions & { userId?: string },
    request: () => Promise<unknown>,
  ) => {
    const opposite = name === 'MESSAGE_REACTION_ADD' ? 'MESSAGE_REACTION_REMOVE' : 'MESSAGE_REACTION_ADD';

    const payload = {
      channel_id: message.channel_id,
      message_id: message.id,
      user_id: options.userId ?? stores.currentUser.getState().user?.id ?? '',
      emoji,
      type: getType(options),
      burst_colors: options.colors,
      isOptimistic: true,
    };

    dispatcher.dispatch(name, payload);

    try {
      await unarchive(message.channel_id);
      await request();
    } catch (error) {
      dispatcher.dispatch(opposite, payload);

      throw error;
    }
  };

  /** Some of the people who reacted with an emoji. `after` is the id of the last one of the page before. */
  const getReactors = async (
    message: MessageReference,
    emoji: ReactionEmoji,
    limit: number,
    isBurst = false,
    after?: string,
  ) => {
    const type = getType({ isBurst });

    const users = await rest.get<User[]>(Routes.messages.reaction(message.channel_id, message.id, toName(emoji)), {
      query: { limit, after, type },
    });

    dispatcher.dispatch('REACTORS_LOADED', { messageId: message.id, emoji, type, users });

    return users;
  };

  return {
    addReaction: (message: MessageReference, emoji: ReactionEmoji, options: ReactionOptions = {}) => {
      return change('MESSAGE_REACTION_ADD', message, emoji, options, () => {
        return rest.put(Routes.messages.userReaction(message.channel_id, message.id, toName(emoji), ME), {
          query: { location: options.location ?? DEFAULT_LOCATION, type: getType(options) },
          retries: RETRIES,
          waitsForRateLimits: true,
        });
      });
    },

    /** Without a `userId` it's the user's own reaction. Others need the permission to manage messages. */
    removeReaction: (
      message: MessageReference,
      emoji: ReactionEmoji,
      options: ReactionOptions & { userId?: string } = {},
    ) => {
      const { userId = ME, isBurst = false, location = DEFAULT_LOCATION } = options;

      return change('MESSAGE_REACTION_REMOVE', message, emoji, options, () => {
        return rest.delete(
          Routes.messages.userReaction(message.channel_id, message.id, toName(emoji), userId, getType(options)),
          {
            query: { location, burst: isBurst },
            retries: RETRIES,
            waitsForRateLimits: true,
          },
        );
      });
    },

    removeAllReactions: async ({ channel_id: channelId, id }: MessageReference) => {
      await unarchive(channelId);
      await rest.delete(Routes.messages.reactions(channelId, id));
    },

    /** Removes what everyone reacted with an emoji. */
    removeEmojiReactions: async (message: MessageReference, emoji: ReactionEmoji) => {
      await unarchive(message.channel_id);
      await rest.delete(Routes.messages.reaction(message.channel_id, message.id, toName(emoji)));
    },

    getReactors,

    /**
     * Loads the first people who reacted into the `reactors` store. Only once until the next connection, also when it
     * fails, because events keep the list right.
     */
    loadReactors: async (message: MessageReference, emoji: ReactionEmoji, isBurst = false) => {
      const type = getType({ isBurst });

      if (getReactorsKey(message.id, emoji, type) in stores.reactors.getState().reactors) {
        return;
      }

      dispatcher.dispatch('REACTORS_LOADED', { messageId: message.id, emoji, type, users: [] });

      await getReactors(message, emoji, FIRST_REACTORS, isBurst).catch(() => undefined);
    },
  };
};
