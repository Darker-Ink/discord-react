import type { APIEmbed } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import type { Uploader } from '@core/actions/uploads';
import { MessageFlags, Routes } from '@core/constants';
import { needsNewUrl } from '@core/lib';
import type { Message, MessageReference, OutgoingFile } from '@core/types';
import type { SendQueue } from './createSendQueue';
import { createLoadingActions } from './loading';
import { createPinActions } from './pins';
import { createPollActions } from './polls';
import { createReactionActions } from './reactions';
import { createSendingActions } from './sending';
import { createUnarchiver } from './unarchive';

export type { ReactionOptions } from './reactions';
export type { ForwardOptions } from './sending';

export interface AttachmentChanges {
  description: string;
  isSpoiler: boolean;
}

export const createMessageActions = (context: ActionContext, uploader: Uploader, queue: SendQueue) => {
  const { rest, dispatcher } = context;
  const unarchive = createUnarchiver(context);

  return {
    ...createLoadingActions(context),
    ...createSendingActions(context, uploader, queue),
    ...createReactionActions(context),
    ...createPollActions(context),
    ...createPinActions(context),

    /** Shows a message that only the user has. */
    addLocal: (message: Message) => dispatcher.dispatch('MESSAGE_CREATE_LOCAL', message),

    /** Takes away what AutoMod said about an edit. */
    dismissBlocked: ({ channel_id: channelId, id: messageId }: MessageReference) => {
      dispatcher.dispatch('MESSAGE_BLOCKED', { channelId, messageId, blocked: null });
    },

    delete: async ({ channel_id: channelId, id }: MessageReference) => {
      await unarchive(channelId);
      await rest.delete(Routes.messages.root(channelId, id), { waitsForRateLimits: true });
    },

    /** Hides the embeds for everyone, or shows them again. */
    suppressEmbeds: async (
      { channel_id: channelId, id, flags = 0 }: MessageReference & Pick<Message, 'flags'>,
      isSuppressed = true,
    ) => {
      await unarchive(channelId);

      await rest.patch(Routes.messages.root(channelId, id), {
        body: { flags: isSuppressed ? flags | MessageFlags.SuppressEmbeds : flags & ~MessageFlags.SuppressEmbeds },
      });
    },

    /** Keeps only these attachments of the user's own message. */
    setAttachments: async ({ channel_id: channelId, id }: MessageReference, attachmentIds: string[]) => {
      await unarchive(channelId);

      await rest.patch(Routes.messages.root(channelId, id), {
        body: { attachments: attachmentIds.map((attachmentId) => ({ id: attachmentId })) },
      });
    },

    /** Changes the description of a file that was sent, and whether it's a spoiler. */
    editAttachment: async (
      { channel_id: channelId, id, attachments }: Message,
      attachmentId: string,
      { description, isSpoiler }: AttachmentChanges,
    ) => {
      await unarchive(channelId);

      await rest.patch(Routes.messages.root(channelId, id), {
        body: {
          attachments: attachments.map((attachment) => {
            return attachment.id === attachmentId
              ? { id: attachment.id, description, is_spoiler: isSpoiler }
              : { id: attachment.id };
          }),
        },
      });
    },

    /** Uploads files and puts them in the user's own message, after what's in it. Throws an `UploadError` like `send`. */
    addAttachments: async ({ channel_id: channelId, id, attachments }: Message, files: OutgoingFile[]) => {
      const added = await uploader.finish(channelId, files, () => undefined);

      await unarchive(channelId);

      await rest.patch(Routes.messages.root(channelId, id), {
        body: { attachments: [...attachments.map((attachment) => ({ id: attachment.id })), ...added] },
      });
    },

    /** Sends a message of an announcement channel to the servers that follow it. */
    publish: ({ channel_id: channelId, id }: MessageReference) => {
      return rest.post(Routes.messages.crosspost(channelId, id));
    },

    /** Waves at someone with one of Discord's stickers, as a reply when there's a message. */
    greet: (channelId: string, stickerId: string, message?: Message) => {
      return rest.post(Routes.messages.greet(channelId), {
        body: {
          sticker_ids: [stickerId],
          ...(message && { message_reference: { channel_id: channelId, message_id: message.id } }),
        },
      });
    },

    /** What the chat would show for links. 4 at most. */
    getEmbeds: async (urls: string[]) => {
      const { embeds } = await rest.post<{ embeds: APIEmbed[] }>(Routes.unfurl, {
        body: { urls },
        waitsForRateLimits: true,
      });

      return embeds;
    },

    /** Addresses of attachments only work for a day. Gives one that works, or the same when nothing has to change. */
    refreshAttachmentUrl: async (url: string) => {
      if (!needsNewUrl(url)) {
        return url;
      }

      const { refreshed_urls: urls } = await rest.post<{ refreshed_urls: { refreshed: string }[] }>(
        Routes.messages.refreshUrls,
        { body: { attachment_urls: [url] }, waitsForRateLimits: true },
      );

      return urls[0]?.refreshed ?? url;
    },
  };
};

export type MessageActions = ReturnType<typeof createMessageActions>;
