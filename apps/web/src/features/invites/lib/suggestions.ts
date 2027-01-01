import { intl, t } from '@discord-react/intl';
import type { StatusType } from 'discord-mana';
import { getGroupName, type GroupSummary } from '@/features/dms/lib/groups';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';

export interface UserSuggestion {
  type: 'user';
  user: Person;
  status?: StatusType;

  /** What they're doing, shown instead of their username. */
  activity?: string;

  /** Already in the server. They can still be invited to a voice channel. */
  isMember?: boolean;
}

/** Someone, or a group, to send the invite to. */
export type InviteSuggestion = UserSuggestion | { type: 'group'; group: GroupSummary };

export interface SuggestionSection {
  /** Null leaves out the heading. */
  title: string | null;

  suggestions: InviteSuggestion[];
}

export const getSuggestionId = (suggestion: InviteSuggestion) => {
  return suggestion.type === 'user' ? suggestion.user.id : suggestion.group.id;
};

const isMember = (suggestion: InviteSuggestion) => suggestion.type === 'user' && suggestion.isMember === true;

const getNames = (suggestion: InviteSuggestion) => {
  if (suggestion.type === 'group') {
    return [getGroupName(suggestion.group)];
  }

  const { user } = suggestion;

  return [getDisplayName(user), user.global_name ?? '', getUserTag(user)];
};

/**
 * What to list for a search. Members only turn up when they're searched for, except for a voice channel, which has
 * its own section for them.
 */
export const getSections = (
  suggestions: InviteSuggestion[],
  query: string,
  isVoiceChannel: boolean,
): SuggestionSection[] => {
  const search = query.trim().toLowerCase();

  const matches = suggestions.filter((suggestion) =>
    getNames(suggestion).some((name) => name.toLowerCase().includes(search)),
  );

  if (!isVoiceChannel) {
    return [{ title: null, suggestions: search ? matches : matches.filter((suggestion) => !isMember(suggestion)) }];
  }

  return [
    { title: intl.string(t.GUILD_MEMBERS), suggestions: matches.filter(isMember) },
    { title: intl.string(t.INVITE_TO_SERVER), suggestions: matches.filter((suggestion) => !isMember(suggestion)) },
  ].filter((section) => section.suggestions.length > 0);
};
