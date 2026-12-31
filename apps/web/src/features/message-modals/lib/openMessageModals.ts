import { Permissions, type Message } from '@discord-react/core';
import type { APIMessage, APIPoll, MessageReaction } from 'discord-mana';
import { messageModals } from '@/features/message-modals/modals';
import { openFullProfile } from '@/features/user-profile';
import { openReport } from '@/features/users/lib/report/openReport';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';
import { getDestinations } from './getDestinations';
import type { ForwardSelection } from './forward';
import { toModalMessage } from './toModalMessage';

const getChannel = ({ channel_id: channelId }: Message) => client.stores.channels.getState().channels[channelId];

const getUserId = () => client.stores.currentUser.getState().user?.id;

const canManage = (message: Message) => {
  return Boolean(getChannel(message)?.guild_id) && getPermissions(message.channel_id).can(Permissions.ManageMessages);
};

export const openReportMessage = (message: Message, onDone?: () => void) => {
  const subject = { name: 'message', message: toModalMessage(message), canDelete: canManage(message) } as const;

  return openReport(subject).then((close) => {
    onDone?.();

    return close;
  });
};

interface DeleteOptions {
  /** Says that holding shift skips the question, so not when it came from the keyboard. */
  showShiftTip?: boolean;
}

export const openDeleteMessage = (message: Message, { showShiftTip = true }: DeleteOptions = {}) => {
  return messageModals.deleteMessage.open({ message: toModalMessage(message), showShiftTip });
};

export const openPinMessage = (message: Message) => {
  const channel = getChannel(message);

  return channel && messageModals.pinMessage.open({ message: toModalMessage(message), channel });
};

export const openUnpinMessage = (message: Message) => {
  return messageModals.unpinMessage.open({ message: toModalMessage(message) });
};

export const openEditPublished = (message: Message, content: string) => {
  return messageModals.editPublishedMessage.open({ message: toModalMessage(message), content });
};

export const openRemoveEmbeds = (message: Message) => {
  return messageModals.removeEmbeds.open({ message: toModalMessage(message) });
};

export const openForward = (message: Message, selection?: ForwardSelection) => {
  return messageModals.forward.open({
    message: toModalMessage(message),
    origin: getChannel(message),
    destinations: getDestinations(),
    selection,
  });
};

/** Who reacted. Opens on the given reaction. */
export const openReactions = (message: Message, initialReaction?: Pick<MessageReaction, 'emoji' | 'type'>) => {
  const guildId = getChannel(message)?.guild_id;

  return messageModals.reactions.open({
    message: toModalMessage(message),
    initialReaction,
    currentUserId: getUserId(),
    canManageMessages: canManage(message),
    onOpenProfile: (user) => openFullProfile(user, guildId),
  });
};

export const openEndPoll = (message: Message) => messageModals.endPoll.open({ message });

export const openPollVotes = (message: APIMessage, initialAnswerId?: number) => {
  if (!message.poll) {
    return;
  }

  return messageModals.pollVotes.open({
    message: message as APIMessage & { poll: APIPoll },
    initialAnswerId,
    onOpenProfile: (user) => openFullProfile(user, message.guild_id),
  });
};
