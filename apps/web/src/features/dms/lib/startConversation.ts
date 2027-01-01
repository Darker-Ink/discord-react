import { createGroupWith } from '@/features/dms/lib/actions';
import { client } from '@/shared/lib/client';
import type { GroupSummary } from './groups';
import { inviteToGroup } from './inviteToGroup';
import type { Recipient } from './recipients';

export interface NewGroupDetails {
  name: string;

  /** A data URI. */
  icon: string | null;
}

interface SplitRecipients {
  friends: Recipient[];

  /** They get a link, and join when they accept it. */
  invited: Recipient[];
}

const splitRecipients = (people: Recipient[], friendIds: ReadonlySet<string>): SplitRecipients => ({
  friends: people.filter(({ id }) => friendIds.has(id)),
  invited: people.filter(({ id }) => !friendIds.has(id)),
});

const getIds = (people: Recipient[]) => people.map(({ id }) => id);

const createGroup = async ({ friends, invited }: SplitRecipients) => {
  const ids = getIds(friends);

  // With one person it would open the DM with them.
  const channelId =
    invited.length > 0 && ids.length === 1
      ? (await createGroupWith(ids[0])).id
      : await client.privateChannels.createGroup(ids);

  await inviteToGroup(channelId, invited);

  return channelId;
};

/** Opens a DM with one person, or makes a group with more. Gives the channel's id. */
export const startConversation = async (
  people: Recipient[],
  friendIds: ReadonlySet<string>,
  { name, icon }: NewGroupDetails,
) => {
  if (people.length === 1) {
    return client.privateChannels.open(people[0].id);
  }

  if (people.length === 0) {
    return client.privateChannels.createGroup([]);
  }

  const channelId = await createGroup(splitRecipients(people, friendIds));

  if (name || icon) {
    await client.privateChannels.edit(channelId, { ...(name && { name }), ...(icon && { icon }) });
  }

  return channelId;
};

export type Conversation = GroupSummary & { isGroup: boolean };

/** Adds people to a group. A DM stays as it is, and a new group is made with everyone in it. */
export const addPeople = async (conversation: Conversation, people: Recipient[], friendIds: ReadonlySet<string>) => {
  const { friends, invited } = splitRecipients(people, friendIds);
  const [other] = conversation.recipients;

  if (!conversation.isGroup && !(friendIds.has(other.id) && friends.length > 0)) {
    return createGroup(splitRecipients([...people, other], friendIds));
  }

  const channelId =
    friends.length > 0 ? await client.privateChannels.addRecipients(conversation.id, getIds(friends)) : conversation.id;

  await inviteToGroup(channelId, invited);

  return channelId;
};
