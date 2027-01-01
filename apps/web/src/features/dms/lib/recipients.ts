import { intl, t } from '@discord-react/intl';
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
  serverMembers: Recipient[];
  query: string;
}

/** Friends to pick from. People from the user's servers only turn up when they're searched for. */
export const getRecipientSections = ({ friends, serverMembers, query }: SectionOptions): RecipientSection[] => {
  const text = query.trim().toLowerCase();

  if (!text) {
    return [{ title: null, people: sortByName(friends) }];
  }

  return [
    { title: intl.string(t.FRIENDS), people: sortByName(search(friends, text)) },
    { title: intl.string(t.GUILD_MEMBERS), people: sortByName(search(serverMembers, text)) },
  ].filter(({ people }) => people.length > 0);
};
