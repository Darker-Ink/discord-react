import { ChannelType, MemberFlags, Permissions } from '@core/constants';
import type { Channel, Member } from '@core/types';

const has = (permissions: bigint, permission: bigint) => (permissions & permission) === permission;

/** `permissions` are the ones in the channel that the thread is in. */
export const getThreadPermissions = (thread: Channel, permissions: bigint, member: Member | undefined) => {
  const isModerator = has(permissions, Permissions.ManageThreads);
  const isGuest = Boolean((member?.flags ?? 0) & MemberFlags.IsGuest);

  if (thread.type === ChannelType.PrivateThread && !thread.member && !isGuest && !isModerator) {
    return 0n;
  }

  const isOpen = !thread.thread_metadata?.locked || isModerator;

  // Whether someone can send in the channel itself doesn't matter in its threads.
  return has(permissions, Permissions.SendMessagesInThreads) && isOpen
    ? permissions | Permissions.SendMessages
    : permissions & ~Permissions.SendMessages;
};

/** Name, tags, slow mode and archiving. The one who made it can do that until a moderator locks it. */
export const canManageThread = (thread: Channel, permissions: bigint, userId: string) => {
  const isOwn = thread.owner_id === userId && !thread.thread_metadata?.locked;

  return isOwn || has(permissions, Permissions.ManageThreads);
};

/** Archived threads open again when someone writes in them, unless they're locked. */
export const canSendInThread = (permissions: bigint) => {
  return has(permissions, Permissions.SendMessages | Permissions.SendMessagesInThreads);
};

const canAddPeople = ({ type, thread_metadata: metadata }: Channel) => {
  return type !== ChannelType.PrivateThread || metadata?.invitable !== false;
};

/** `permissions` are the ones in the thread. */
export const canInviteToThread = (thread: Channel, permissions: bigint) => {
  return has(permissions, Permissions.ManageThreads) || (canSendInThread(permissions) && canAddPeople(thread));
};
