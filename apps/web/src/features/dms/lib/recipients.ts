import { intl, t } from '@discord/i18n';
import type { GuildIconGuild, StatusType } from 'discord-mana';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { getDisplayName, type Person } from '@/shared/lib/names';

/** Someone who can be added to a conversation. */
export type Recipient = Person & {
  status?: StatusType;

  /** Servers the user shares with them, for people who aren't friends. */
  mutualGuilds?: GuildIconGuild[];

  /** The name that fits the search. It's shown in place of the display name. */
  matchedName?: string;
};

export interface RecipientSection {
  /** Null leaves out the heading. */
  title: string | null;

  people: Recipient[];

  /** More people are being looked for. */
  isSearching?: boolean;
}

const compare = (a: string, b: string) => a.toLowerCase().localeCompare(b.toLowerCase());

const sortByName = (people: Recipient[]) => {
  return people.toSorted((a, b) => compare(getDisplayName(a), getDisplayName(b)));
};

/** How well a name fits. 0 when it doesn't. `query` is in lower case. */
const getScore = (name: string, query: string) => {
  const text = name.toLowerCase();

  if (text.startsWith(query)) {
    return 10;
  }

  if (text.includes(query)) {
    return 5;
  }

  return isFuzzyMatch(query, text) ? 1 : 0;
};

/** The best matches first. When two names fit as well, the username wins. */
const search = (people: Recipient[], query: string): Recipient[] => {
  return people
    .map((person) => {
      const names = [person.username, person.nick, person.global_name].filter((name) => name != null);
      const matches = names.map((name) => ({ name, score: getScore(name, query) }));
      const best = matches.toSorted((a, b) => b.score - a.score)[0];

      return { person, ...best };
    })
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score || compare(a.name, b.name))
    .map(({ person, name }) => ({ ...person, matchedName: name }));
};

interface SectionOptions {
  friends: Recipient[];

  /** Undefined when the user isn't in a server. */
  serverMembers?: Recipient[];

  query: string;
  isSearching: boolean;
}

/** Friends to pick from. People from the user's servers only turn up when they're searched for. */
export const getRecipientSections = ({
  friends,
  serverMembers,
  query,
  isSearching,
}: SectionOptions): RecipientSection[] => {
  const text = query.toLowerCase();
  const find = (people: Recipient[]) => (text.trim() ? search(people, text) : sortByName(people));
  const foundFriends = find(friends);

  if (!text || !serverMembers) {
    return [{ title: null, people: foundFriends }];
  }

  return [
    { title: intl.string(t.FRIENDS), people: foundFriends },
    { title: intl.string(t.GUILD_MEMBERS), people: text.trim() ? find(serverMembers) : [], isSearching },
  ].filter((section) => section.people.length > 0 || section.isSearching);
};
