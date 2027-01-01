import { Stack, type APIAttachment, type APIMessage } from 'discord-mana';
import { defineConfirm, defineModal } from '@/features/modals';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { ProTip } from '@/shared/components/ProTip';
import type { ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';
import { pinOrExplain, unpinOrExplain } from './pins';
import { isDirectMessage } from './messages';

interface MessageProps {
  message: APIMessage;
}

interface ChannelMessageProps extends MessageProps {
  channel: ChannelSummary;
}

export const messageConfirms = {
  deleteMessage: defineModal(() =>
    import('@/features/message-modals/components/DeleteMessageModal').then((module) => module.DeleteMessageModal),
  ),

  pinMessage: defineConfirm(({ message, channel }: ChannelMessageProps) => {
    const place = isDirectMessage(channel.type) ? 'the current channel' : `#${channel.name}`;

    return {
      title: 'Pin It. Pin It Good.',
      subtitle: `Hey, just double checking that you want to pin this message to ${place} for posterity and greatness?`,
      children: <MessagePreview message={message} />,
      confirmText: 'Oh yeah. Pin it',
      variant: 'primary',
      onConfirm: () => void pinOrExplain(message, channel),
    };
  }),

  unpinMessage: defineConfirm(({ message }: MessageProps) => ({
    title: 'Unpin Message',
    subtitle: 'You sure you want to remove this pinned message?',
    children: (
      <Stack gap={20}>
        <MessagePreview message={message} />

        <ProTip>
          You can hold down shift when clicking <strong>unpin message</strong> to bypass this confirmation entirely.
        </ProTip>
      </Stack>
    ),
    confirmText: 'Remove it please!',
    onConfirm: () => void unpinOrExplain(message),
  })),

  /** For messages that were published, before saving an edit. */
  editPublishedMessage: defineConfirm(({ message, content }: MessageProps & { content: string }) => ({
    title: 'Are you sure?',
    subtitle:
      'This message will also be updated in all servers following this channel. It may take some time before all servers are updated.',
    confirmText: 'Confirm',
    variant: 'primary',
    onConfirm: () => client.messages.edit(message, content),
  })),

  publishMessage: defineModal(() =>
    import('@/features/message-modals/components/PublishMessageModal').then((module) => module.PublishMessageModal),
  ),

  removeEmbeds: defineConfirm(({ message }: MessageProps) => ({
    title: 'Are you sure?',
    subtitle: 'This will remove all embeds on this message for everyone.',
    children: 'Hold shift when clearing embeds to skip this modal.',
    size: 'sm',
    confirmText: 'Remove All Embeds',
    onConfirm: () => client.messages.suppressEmbeds(message),
  })),

  removeAttachment: defineConfirm(({ message, attachment }: MessageProps & { attachment: APIAttachment }) => ({
    title: 'Are you sure?',
    subtitle: 'This will remove this attachment from this message permanently.',
    confirmText: 'Remove Attachment',

    onConfirm: () => {
      const remaining = (message.attachments ?? []).filter(({ id }) => id !== attachment.id);

      return client.messages.setAttachments(
        message,
        remaining.map(({ id }) => id),
      );
    },
  })),
};
