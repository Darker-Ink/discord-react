import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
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

  pinMessage: defineConfirm(({ message, channel }: ChannelMessageProps) => ({
    title: intl.string(t.PIN_MESSAGE_TITLE),

    subtitle: isDirectMessage(channel.type)
      ? intl.string(t.PIN_MESSAGE_BODY_PRIVATE_CHANNEL)
      : intl.formatToPlainString(t.PIN_MESSAGE_BODY, { channelName: channel.name ?? '' }),

    children: <MessagePreview message={message} />,
    confirmText: intl.string(t.PIN_CONFIRM),
    variant: 'primary',
    onConfirm: () => void pinOrExplain(message, channel),
  })),

  unpinMessage: defineConfirm(({ message }: MessageProps) => ({
    title: intl.string(t.UNPIN_MESSAGE_TITLE),
    subtitle: intl.string(t.UNPIN_MESSAGE_BODY),
    children: (
      <Stack gap={20}>
        <MessagePreview message={message} />

        <ProTip>{intl.format(t.UNPIN_MESSAGE_CONTEXT_MENU_HINT, {})}</ProTip>
      </Stack>
    ),
    confirmText: intl.string(t.UNPIN_CONFIRM),
    onConfirm: () => void unpinOrExplain(message),
  })),

  /** For messages that were published, before saving an edit. */
  editPublishedMessage: defineConfirm(({ message, content }: MessageProps & { content: string }) => ({
    title: intl.string(t.MODIFY_FOLLOWED_NEWS_HEADER),
    subtitle: intl.string(t.EDIT_FOLLOWED_NEWS_BODY),
    confirmText: intl.string(t.CONFIRM),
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
    title: intl.string(t.SUPPRESS_EMBED_TITLE),
    subtitle: intl.string(t.SUPPRESS_EMBED_BODY),
    children: intl.string(t.SUPPRESS_EMBED_TIP),
    size: 'sm',
    confirmText: intl.string(t.SUPPRESS_EMBED_CONFIRM),
    onConfirm: () => runInBackground(() => client.messages.suppressEmbeds(message)),
  })),

  removeAttachment: defineConfirm(({ message, attachment }: MessageProps & { attachment: APIAttachment }) => ({
    title: intl.string(t.REMOVE_ATTACHMENT_TITLE),
    subtitle: intl.string(t.REMOVE_ATTACHMENT_BODY),
    confirmText: intl.string(t.REMOVE_ATTACHMENT_CONFIRM),

    onConfirm: () => {
      const remaining = (message.attachments ?? []).map(({ id }) => id).filter((id) => id !== attachment.id);

      runInBackground(() => client.messages.setAttachments(message, remaining));
    },
  })),
};
