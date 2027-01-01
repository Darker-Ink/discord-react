import { APIError } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Stack, type APIAttachment, type APIMessage } from 'discord-mana';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { ProTip } from '@/shared/components/ProTip';
import type { ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';
import { isDirectMessage } from './messages';
import { pinOrExplain, unpinOrExplain } from './pins';
import { runInBackground } from './runInBackground';

interface MessageProps {
  message: APIMessage;
}

interface ChannelMessageProps extends MessageProps {
  channel: ChannelSummary;
}

const describePublishError = (error: unknown) => {
  if (!(error instanceof APIError) || error.status !== 429) {
    return intl.string(t.PUBLISH_FOLLOWED_NEWS_GENERIC_BODY);
  }

  const minutes = Math.floor(Number(error.body.retry_after ?? 0) / 60);

  return intl.formatToPlainString(t.PUBLISH_FOLLOWED_NEWS_FAIL_BODY, { retryAfter: minutes });
};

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
    onConfirm: () => runInBackground(() => client.messages.edit(message, content)),
  })),

  publishMessage: defineModal(() =>
    import('@/features/message-modals/components/PublishMessageModal').then((module) => module.PublishMessageModal),
  ),

  publishFailed: defineAlert(({ error }: { error: unknown }) => ({
    title: intl.string(t.PUBLISH_FOLLOWED_NEWS_FAIL_TITLE),
    subtitle: describePublishError(error),
    size: 'sm',
  })),

  removeEmbeds: defineConfirm(({ message }: MessageProps) => ({
    title: 'Are you sure?',
    subtitle: 'This will remove all embeds on this message for everyone.',
    children: 'Hold shift when clearing embeds to skip this modal.',
    size: 'sm',
    confirmText: 'Remove All Embeds',
    onConfirm: () => runInBackground(() => client.messages.suppressEmbeds(message)),
  })),

  removeAttachment: defineConfirm(({ message, attachment }: MessageProps & { attachment: APIAttachment }) => ({
    title: 'Are you sure?',
    subtitle: 'This will remove this attachment from this message permanently.',
    confirmText: 'Remove Attachment',

    onConfirm: () => {
      const remaining = (message.attachments ?? []).map(({ id }) => id).filter((id) => id !== attachment.id);

      runInBackground(() => client.messages.setAttachments(message, remaining));
    },
  })),
};
