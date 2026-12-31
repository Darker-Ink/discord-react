import type { Channel, Member, User } from '@discord-react/core';

export const getDisplayName = (user: User | undefined, member?: Member) => {
  return member?.nick ?? user?.global_name ?? user?.username ?? 'Unknown User';
};

/** `users` are the other people in the DM. */
export const getPrivateChannelName = ({ name }: Channel, users: (User | undefined)[]) => {
  return name || users.map((user) => getDisplayName(user)).join(', ') || 'Unnamed';
};
