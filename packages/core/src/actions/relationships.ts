import { RelationshipType, Routes } from '@core/constants';
import type { FriendSuggestion } from '@core/types';
import type { ActionContext } from './context';

/** Spam and ignored people. */
const HIDDEN_REQUESTS = [1, 2];

export interface RelationshipOptions {
  /** Where in the app it happened, like `Friends`. */
  location?: string;
}

export interface FriendRequestOptions extends RelationshipOptions {
  isSuggestion?: boolean;

  /** Discord asks to confirm requests from people with nothing in common, with `ErrorCode.StrangerNotConfirmed`. */
  confirmStranger?: boolean;
}

export const createRelationshipActions = ({ rest, dispatcher }: ActionContext) => {
  // The gateway updates the store after each of these.
  const getPath = (userId: string) => Routes.relationships.root(userId);

  const getContext = ({ location }: RelationshipOptions) => (location ? { location } : undefined);

  const loadSuggestions = async () => {
    const suggestions = await rest.get<FriendSuggestion[]>(Routes.relationships.suggestions);

    dispatcher.dispatch('FRIEND_SUGGESTIONS_LOADED', { suggestions });
  };

  dispatcher.subscribe('READY', ({ friendSuggestionCount }) => {
    if (friendSuggestionCount > 0) {
      // They aren't important enough to tell the user.
      void loadSuggestions().catch(() => undefined);
    }
  });

  return {
    /** Sends a friend request, or accepts theirs. */
    add: (userId: string, options: FriendRequestOptions = {}) => {
      return rest.put(getPath(userId), {
        body: { from_friend_suggestion: options.isSuggestion, confirm_stranger_request: options.confirmStranger },
        context: getContext(options),
      });
    },

    /** Sends a friend request. Old names have a number, like `user#1234`. The note is shown with it. */
    addByUsername: (name: string, { note, ...options }: RelationshipOptions & { note?: string } = {}) => {
      const [username, discriminator] = name.trim().split('#');

      return rest.post(Routes.relationships.all, {
        body: { username, discriminator: discriminator ? Number(discriminator) : null, note: note || undefined },
        context: getContext(options),
      });
    },

    block: (userId: string, options: RelationshipOptions = {}) => {
      return rest.put(getPath(userId), {
        body: { type: RelationshipType.Blocked },
        context: getContext(options),
      });
    },

    /** Removes a friend, unblocks someone, or takes back or turns down a friend request. */
    remove: (userId: string, options: RelationshipOptions = {}) => {
      return rest.delete(getPath(userId), { context: getContext(options) });
    },

    /** They can still write to the user, but their messages are hidden. */
    ignore: (userId: string, options: RelationshipOptions = {}) => {
      return rest.put(Routes.relationships.ignore(userId), { context: getContext(options) });
    },

    unignore: (userId: string, options: RelationshipOptions = {}) => {
      return rest.delete(Routes.relationships.ignore(userId), { context: getContext(options) });
    },

    /** Only for friends. Null removes it. */
    setNickname: (userId: string, nickname: string | null) => rest.patch(getPath(userId), { body: { nickname } }),

    /** Turns down all friend requests, or only spam and the ones from ignored people. */
    clearRequests: async ({ onlyHidden = false } = {}) => {
      await rest.delete(Routes.relationships.all, {
        query: { relationship_type: RelationshipType.IncomingRequest },
        body: onlyHidden ? { filters: HIDDEN_REQUESTS } : undefined,
      });

      dispatcher.dispatch('RELATIONSHIP_REQUESTS_CLEARED', { onlyHidden });
    },

    dismissSuggestion: async (userId: string) => {
      await rest.delete(Routes.relationships.suggestion(userId));
      dispatcher.dispatch('FRIEND_SUGGESTION_DELETE', { suggested_user_id: userId });
    },
  };
};
