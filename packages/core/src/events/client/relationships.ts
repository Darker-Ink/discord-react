import type { FriendSuggestion } from '@core/types';

export interface RelationshipClientEvents {
  /** All incoming friend requests are gone, or only spam and the ones from ignored people. */
  RELATIONSHIP_REQUESTS_CLEARED: { onlyHidden: boolean };

  FRIEND_SUGGESTIONS_LOADED: { suggestions: FriendSuggestion[] };
}
