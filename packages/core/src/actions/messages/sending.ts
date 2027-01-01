import type { ActionContext } from '@core/actions/context';
import { toSendError, type Uploader } from '@core/actions/uploads';
import { ErrorCode, ReferenceType, Routes, SECOND } from '@core/constants';
import { APIError } from '@core/rest';
import { findMessage, isSlowmodeActive } from '@core/stores';
import type { Message, MessageReference, OutgoingFile, OutgoingMessage, SendResult } from '@core/types';
import type { SendQueue } from './createSendQueue';
import { createPendingMessage, isEmpty, NO_REPLY_MENTION, parseSilent, toMessageBody } from './toMessageBody';
import { createUnarchiver } from './unarchive';

const AUTOMOD_CODES: ReadonlySet<number> = new Set([
  ErrorCode.AutomodMessageBlocked,
  ErrorCode.AutomodTitleBlocked,
  ErrorCode.AutomodUnavailable,
]);

/** Discord's own client doesn't let more messages wait. */
const MAX_WAITING = 5;

/** When the connection fails. */
const SEND_RETRIES = 3;
const EDIT_RETRIES = 1;

export interface ForwardOptions {
  /** Sent after it as a message of its own. */
  comment?: string;

  /** Only these, for a message with several. */
  attachmentIds?: string[];

  embedIndices?: number[];
}

/** What's needed of a message to edit it. */
interface EditedMessage extends MessageReference, Pick<Partial<Message>, 'blockedByAutomod'> {
  mentions?: { id: string }[];
  referenced_message?: { author: { id: string } } | null;
}

const getUploadIds = (files: OutgoingFile[] = []) => files.flatMap(({ uploadId }) => uploadId ?? []);

export const createSendingActions = (context: ActionContext, uploader: Uploader, queue: SendQueue) => {
  const { rest, dispatcher, stores, permissions } = context;
  const unarchive = createUnarchiver(context);

  /** By nonce, for messages that aren't sent yet. What's shown doesn't have everything that's needed to try again. */
  const unsent = new Map<string, OutgoingMessage>();

  dispatcher.subscribe('LOGOUT', () => {
    queue.clear();
    unsent.clear();
  });

  const getChannel = (channelId: string) => stores.channels.getState().channels[channelId];

  const isShown = (channelId: string, id: string) => {
    return findMessage(stores.messages.getState().histories[channelId], id) !== undefined;
  };

  /** Takes a message out of the list without asking Discord, which doesn't have it. */
  const hide = (channelId: string, id: string) => {
    dispatcher.dispatch('MESSAGE_DELETE', { channel_id: channelId, id });
  };

  const forget = (nonce: string) => {
    uploader.forget(getUploadIds(unsent.get(nonce)?.files));
    unsent.delete(nonce);
  };

  const reportBlocked = (channelId: string, messageId: string, error: unknown, isEdit: boolean) => {
    if (error instanceof APIError && AUTOMOD_CODES.has(error.code)) {
      dispatcher.dispatch('MESSAGE_BLOCKED', {
        channelId,
        messageId,
        blocked: { reason: error.body.message, isEdit },
      });
    }
  };

  const updateSlowmode = (channelId: string, error: unknown) => {
    const seconds =
      error instanceof APIError && error.code === ErrorCode.SlowmodeRateLimited ? error.body.retry_after : null;

    if (seconds) {
      dispatcher.dispatch('SLOWMODE_CHANGE', {
        channelId,
        kind: 'message',
        until: Date.now() + Number(seconds) * SECOND,
      });
    }
  };

  const fail = (pending: Message, outgoing: OutgoingMessage, error: unknown): SendResult => {
    const { channel_id: channelId, id: nonce } = pending;
    const sendError = toSendError(error);

    updateSlowmode(channelId, error);

    // Polls are made in a window of their own, which shows the error.
    if (outgoing.poll) {
      hide(channelId, nonce);
      forget(nonce);
    } else {
      reportBlocked(channelId, nonce, error, false);
      dispatcher.dispatch('MESSAGE_SEND_FAILED', { channelId, nonce, error: sendError });
    }

    return { error: sendError };
  };

  /** Waits for its turn. Resolves with the result, also when it failed. */
  const post = (channelId: string, nonce: string, body: object) => {
    return new Promise<Message | null>((resolve, reject) => {
      queue.add(channelId, {
        id: nonce,

        run: async (signal) => {
          try {
            resolve(
              await rest.post<Message>(Routes.messages.all(channelId), {
                body,
                signal,
                retries: SEND_RETRIES,
                waitsForRateLimits: true,
              }),
            );
          } catch (error) {
            if (!signal.aborted) {
              queue.drop(channelId);
            }

            reject(error);
          }
        },

        onDrop: () => resolve(null),
      });
    });
  };

  const deliver = async (pending: Message, outgoing: OutgoingMessage): Promise<SendResult> => {
    const { channel_id: channelId, id: nonce } = pending;

    const onProgress = (progress: number) => {
      dispatcher.dispatch('MESSAGE_UPLOAD_PROGRESS', { channelId, nonce, progress });
    };

    try {
      const attachments = await uploader.finish(channelId, outgoing.files ?? [], onProgress);

      if (!unsent.has(nonce)) {
        return {};
      }

      const message = await post(channelId, nonce, toMessageBody(pending, outgoing, attachments));

      if (!message) {
        dispatcher.dispatch('MESSAGE_SEND_FAILED', { channelId, nonce });

        return {};
      }

      forget(nonce);

      // The gateway usually does this, unless it's reconnecting.
      if (isShown(channelId, nonce)) {
        dispatcher.dispatch('MESSAGE_CREATE', message);
      }

      return { message };
    } catch (error) {
      // It was taken back.
      return unsent.has(nonce) ? fail(pending, outgoing, error) : {};
    }
  };

  /** Shows the message right away and resolves when Discord has it, or when it failed. It doesn't reject. */
  const send = async (channelId: string, outgoing: OutgoingMessage): Promise<SendResult> => {
    const author = stores.currentUser.getState().user;

    if (!author || isEmpty(outgoing)) {
      return {};
    }

    const files = outgoing.files?.map((file) => ({ uploadId: crypto.randomUUID(), ...file }));
    const prepared = { ...outgoing, files };
    const pending = createPendingMessage(channelId, getChannel(channelId)?.guild_id, author, prepared);

    unsent.set(pending.id, prepared);
    dispatcher.dispatch('MESSAGE_SEND_START', pending);

    return deliver(pending, prepared);
  };

  const takeBack = (channelId: string, nonce: string) => {
    unsent.delete(nonce);
    queue.cancel(channelId, nonce);
    hide(channelId, nonce);
  };

  /** Nothing is shown until Discord has it, because what's in it comes from another channel. */
  const forwardTo = async (channelId: string, message: MessageReference, options: ForwardOptions) => {
    const { attachmentIds, embedIndices } = options;
    const { content: comment, isSilent } = parseSilent(options.comment?.trim() ?? '');
    const author = stores.currentUser.getState().user!;
    const silence = createPendingMessage(channelId, undefined, author, { content: '', isSilent });

    await post(channelId, silence.id, {
      ...toMessageBody(silence, { content: '' }, []),
      message_reference: {
        type: ReferenceType.Forward,
        guild_id: getChannel(message.channel_id)?.guild_id,
        channel_id: message.channel_id,
        message_id: message.id,
        forward_only:
          attachmentIds || embedIndices ? { attachment_ids: attachmentIds, embed_indices: embedIndices } : undefined,
      },
    });

    const channel = getChannel(channelId);

    if (comment && channel && !isSlowmodeActive(channel, permissions.getChannel(channelId))) {
      await send(channelId, { content: comment, isSilent });
    }
  };

  return {
    send,

    /** Removes a message that isn't sent yet, or that only this client has. Uploads of it are stopped. */
    discard: ({ channel_id: channelId, id }: Message) => {
      uploader.cancel(getUploadIds(unsent.get(id)?.files));
      takeBack(channelId, id);
    },

    /** Sends a message that failed again, at the end. Files that were uploaded aren't uploaded again. */
    retry: ({ channel_id: channelId, id }: Message): Promise<SendResult> => {
      const outgoing = unsent.get(id);

      if (!outgoing) {
        return Promise.resolve({});
      }

      takeBack(channelId, id);

      return send(channelId, outgoing);
    },

    /** Resolves with what happened for each channel, in the same order. */
    forward: (message: MessageReference, channelIds: string[], options: ForwardOptions = {}) => {
      return Promise.allSettled(channelIds.map((channelId) => forwardTo(channelId, message, options)));
    },

    /** Goes after what's still being sent in the channel. Rejects when it fails. */
    edit: async (message: EditedMessage, content: string) => {
      const { channel_id: channelId, id, referenced_message: referenced, mentions } = message;

      // Without this, the edit would mention them after all.
      const isSilentReply = referenced && !mentions?.some((user) => user.id === referenced.author.id);

      await unarchive(channelId);

      try {
        const edited = await new Promise<Message>((resolve, reject) => {
          queue.add(channelId, {
            id,

            run: (signal) => {
              return rest
                .patch<Message>(Routes.messages.root(channelId, id), {
                  body: { content, allowed_mentions: isSilentReply ? NO_REPLY_MENTION : undefined },
                  retries: EDIT_RETRIES,
                  waitsForRateLimits: true,
                  signal,
                })
                .then(resolve, reject);
            },
          });
        });

        if (message.blockedByAutomod) {
          dispatcher.dispatch('MESSAGE_BLOCKED', { channelId, messageId: id, blocked: null });
        }

        return edited;
      } catch (error) {
        reportBlocked(channelId, id, error, true);

        throw error;
      }
    },

    /** Too many messages are waiting for the ones before them. */
    isQueueFull: () => queue.getSize() >= MAX_WAITING,
  };
};
