import { sortRecipients } from '@core/lib';
import type { Channel, Member, Presence, User } from '@core/types';
import type { RawChannel, RawMember, RawPresence } from './rawTypes';

/** The people of a DM are kept as ids, their users go to the users store. */
export const toChannel = ({ recipients, ...channel }: RawChannel, guildId?: string): Channel => {
  const recipientIds = recipients?.map(({ id }) => id) ?? channel.recipient_ids;

  return {
    ...channel,
    ...(guildId && { guild_id: guildId }),
    ...(recipientIds && { recipient_ids: sortRecipients(recipientIds, channel.id) }),
  };
};

export const toMember = ({ user, ...member }: RawMember): Member => ({
  ...member,
  user_id: member.user_id ?? user?.id ?? '',
});

export const toPresence = ({ user_id: userId, ...presence }: RawPresence): Presence => ({
  ...presence,
  user: presence.user ?? { id: userId ?? '' },
});

export const getUsers = (items: { user?: User; recipients?: User[] }[]) => {
  return items.flatMap(({ user, recipients = [] }) => (user ? [user, ...recipients] : recipients));
};
