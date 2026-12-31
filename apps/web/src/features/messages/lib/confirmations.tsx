import type { Message } from '@discord-react/core';
import { openConfirmModal, type OpenConfirmModalProps } from 'discord-mana';
import { MessagePreview } from '@/features/messages/components/MessagePreview';
import { client } from '@/shared/lib/client';

const confirmFor = (message: Message, props: OpenConfirmModalProps) => {
  openConfirmModal({ ...props, children: <MessagePreview message={message} /> });
};

export const confirmDelete = (message: Message) => {
  confirmFor(message, {
    title: 'Delete Message',
    subtitle: 'Are you sure you want to delete this message?',
    confirmText: 'Delete',
    onConfirm: () => client.messages.delete(message),
  });
};

export const confirmPin = (message: Message) => {
  confirmFor(message, {
    title: 'Pin It. Pin It Good.',
    subtitle: 'Hey, just double checking that you want to pin this message to the current channel for posterity?',
    confirmText: 'Oh yeah. Pin it',
    variant: 'primary',
    onConfirm: () => client.messages.pin(message),
  });
};

export const confirmUnpin = (message: Message) => {
  confirmFor(message, {
    title: 'Unpin Message',
    subtitle: 'You sure you want to remove this pinned message?',
    confirmText: 'Remove it please!',
    onConfirm: () => client.messages.unpin(message),
  });
};

export const confirmSuppressEmbeds = (message: Message) => {
  openConfirmModal({
    title: 'Are you sure?',
    subtitle: 'This will remove all embeds on this message for everyone.',
    confirmText: 'Remove All Embeds',
    onConfirm: () => client.messages.suppressEmbeds(message),
  });
};
