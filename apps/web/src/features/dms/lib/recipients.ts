import { intl, t } from '@discord/i18n';
import type { GuildIconGuild, StatusType } from 'discord-mana';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';

/** Someone who can be added to a conversation. */
export type Recipient = Person & {
  status?: StatusType;

  /** Servers the user shares with them, for people who aren't friends. */
  mutualGuilds?: GuildIconGuild[];
};

export interface RecipientSection {
  /** Null leaves out the heading. */
  title: string | null;

  people: Recipient[];

  /** More people are being looked for. */
  isSearching?: boolean;
}

const sortByName = (people: Recipient[]) => {
  return people.toSorted((a, b) => getDisplayName(a).toLowerCase().localeCompare(getDisplayName(b).toLowerCase()));
};

const search = (people: Recipient[], query: string) => {
  return people.filter((person) =>
    [getDisplayName(person), person.global_name, getUserTag(person)].some((name) =>
      name?.toLowerCase().includes(query),
    ),
  );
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
  const text = query.trim().toLowerCase();
  const foundFriends = sortByName(text ? search(friends, text) : friends);

  if (!text || !serverMembers) {
    return [{ title: null, people: foundFriends }];
  }

  return [
    { title: intl.string(t.FRIENDS), people: foundFriends },
    { title: intl.string(t.GUILD_MEMBERS), people: sortByName(search(serverMembers, text)), isSearching },
  ].filter((section) => section.people.length > 0 || section.isSearching);
};
