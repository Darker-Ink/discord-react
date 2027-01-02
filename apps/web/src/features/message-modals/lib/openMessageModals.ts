import { Permissions, type Message } from '@discord/core';
import {
  createMosaicItemFromAttachment,
  type APIAttachment,
  type APIMessage,
  type APIPoll,
  type MessageReaction,
} from 'discord-mana';
import { messageModals } from '@/features/message-modals/modals';
import { openReport } from '@/features/users/lib/report/openReport';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';
import type { ForwardSelection } from './forward';
import type { PollAction } from './pollModals';
import { toModalMessage } from './toModalMessage';

const getChannel = ({ channel_id: channelId }: Message) => client.stores.channels.getState().channels[channelId];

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

/** For the message of someone who wrote for the first time. */
export const openReportFirstMessage = (message: Message, onSubmit: () => void) => {
  return openReport({ name: 'first_dm', message: toModalMessage(message) }, { onSubmit });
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

/** Asks before it goes to every channel that follows this one. */
export const openPublish = (message: Message) => messageModals.publishMessage.open({ message });

export const openEditPublished = (message: Message, content: string) => {
  return messageModals.editPublishedMessage.open({ message: toModalMessage(message), content });
};

export const openRemoveEmbeds = (message: Message) => {
  return messageModals.removeEmbeds.open({ message: toModalMessage(message) });
};

export const openRemoveAttachment = (message: Message, attachment: APIAttachment) => {
  return messageModals.removeAttachment.open({ message: toModalMessage(message), attachment });
};

/** The title with the file's extension, or else its name. */
const getShownName = ({ title, filename }: APIAttachment) => {
  return title ? title + (filename.match(/(?<=.)\.[^.]*$/)?.[0] ?? '') : filename;
};

const MEDIA_TYPES = { IMAGE: 'image', VIDEO: 'video' } as const;

/** For a file in a message that was sent. */
export const openEditAttachment = (message: Message, attachment: APIAttachment) => {
  const { type, spoiler } = createMosaicItemFromAttachment(attachment, true);

  return messageModals.editAttachment.open({
    attachment: {
      filename: getShownName(attachment),
      type: type === 'IMAGE' || type === 'VIDEO' ? MEDIA_TYPES[type] : 'file',
      url: attachment.proxy_url,
      description: attachment.description,
      isSpoiler: spoiler,
    },

    canRename: false,
    onSave: (details) => void client.messages.editAttachment(message, attachment.id, details),
  });
};

export const openForward = (message: Message, selection?: ForwardSelection, onSent?: () => void) => {
  return messageModals.forward.open({ message: toModalMessage(message), selection, onSent });
};

/** Who reacted. Opens on the given reaction. */
export const openReactions = (message: Message, initialReaction?: Pick<MessageReaction, 'emoji' | 'type'>) => {
  return messageModals.reactions.open({
    message: toModalMessage(message),
    initialReaction,
    canManageMessages: canManage(message),
  });
};

export const openEndPoll = (message: Message) => messageModals.endPoll.open({ message });

/** Resolves to false, since nothing was voted. */
export const openJoinForPoll = async (guildId: string | null, wanted: PollAction) => {
  if (guildId) {
    await messageModals.joinForPoll.open({ guildId, wanted });
  }

  return false;
};

export const openPollVotes = (message: APIMessage, initialAnswerId?: number) => {
  if (!message.poll) {
    return;
  }

  return messageModals.pollVotes.open({
    message: message as APIMessage & { poll: APIPoll },
    initialAnswerId,
  });
};
