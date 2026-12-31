import { AllowedMentionsTypes, MessageFlags, MessageType, ReactionType } from 'discord-api-types/v10';
import { ErrorCode } from '@core/constants';
import type { ReactionEmoji } from '@core/events';
import { createSnowflake } from '@core/lib';
import { APIError } from '@core/rest';
import type { Message, OutgoingFile, SendError, User } from '@core/types';
import type { ActionContext } from '@core/actions/context';
import { uploadFiles, type UploadedFile } from '@core/actions/uploads';
import { createLoadingActions } from './loading';

const PINS_PER_PAGE = 50;

const FORBIDDEN = 403;

export interface MessagePin {
  pinned_at: string;
  message: Message;
}

export interface OutgoingMessage {
  content: string;
  reply?: { message: Message; mention: boolean };
  files?: OutgoingFile[];
}

const toEmojiPath = ({ id, name }: ReactionEmoji) => encodeURIComponent(id ? `${name}:${id}` : (name ?? ''));

const createPendingMessage = (channelId: string, author: User, { content, reply, files }: OutgoingMessage): Message => {
  const nonce = createSnowflake();

  return {
    id: nonce,
    nonce,
    channel_id: channelId,
    author,
    content,
    type: reply ? MessageType.Reply : MessageType.Default,
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
    tts: false,
    pinned: false,
    mention_everyone: false,
    mentions: reply?.mention ? [reply.message.author] : [],
    mention_roles: [],
    attachments: [],
    embeds: [],
    components: [],
    sendState: 'sending',
    ...(files?.length && { upload: { files, progress: 0 } }),
    ...(reply && {
      message_reference: { type: 0, channel_id: channelId, message_id: reply.message.id },
      referenced_message: reply.message,
    }),
  };
};

/** Without this, an edit would ping the author of a message that was replied to without a ping. */
const getEditMentions = ({ type, referenced_message: replied, mentions }: Message) => {
  if (type !== MessageType.Reply || !replied || mentions.some(({ id }) => id === replied.author.id)) {
    return undefined;
  }

  return { parse: Object.values(AllowedMentionsTypes), replied_user: false };
};

const toBody = (
  { content, nonce, message_reference: reference, mentions }: Message,
  attachments: UploadedFile[] | undefined,
) => ({
  content,
  nonce,
  tts: false,
  flags: 0,
  attachments,
  ...(reference && {
    message_reference: reference,
    allowed_mentions: {
      parse: Object.values(AllowedMentionsTypes),
      replied_user: mentions.length > 0,
    },
  }),
});

/** Discord's own client doesn't let more messages wait. */
const MAX_WAITING = 5;

const AUTOMOD_CODES = new Set<number>([
  ErrorCode.AutomodMessageBlocked,
  ErrorCode.AutomodTitleBlocked,
  ErrorCode.AutomodUnavailable,
]);

const toSendError = (error: unknown): SendError => {
  return error instanceof APIError
    ? { status: error.status, code: error.code, message: error.message }
    : { code: 0, message: String(error) };
};

const isAutomodError = (error: unknown): error is APIError => {
  return error instanceof APIError && AUTOMOD_CODES.has(error.code);
};

/** Runs what's added for a key one after the other, so messages arrive in the order they were sent. */
const createQueues = () => {
  const queues = new Map<string, Promise<void>>();

  return (key: string, run: () => Promise<void>) => {
    const next = (queues.get(key) ?? Promise.resolve()).then(run);

    queues.set(key, next);

    return next;
  };
};

export const createMessageActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const addToQueue = createQueues();
  const waiting = new Map<string, Message>();

  const isPending = (channelId: string, nonce: string) => {
    return stores.messages.getState().histories[channelId]?.messages.some(({ id }) => id === nonce) ?? false;
  };

  const deliver = async (pending: Message) => {
    const { channel_id: channelId, id: nonce, upload } = pending;

    const onProgress = (progress: number) => {
      dispatcher.dispatch('MESSAGE_UPLOAD_PROGRESS', { channelId, nonce, progress });
    };

    try {
      const attachments = upload && (await uploadFiles(rest, channelId, upload.files, onProgress));

      // It can be taken back while the files are still going up.
      if (upload && !isPending(channelId, nonce)) {
        return;
      }

      const message = await rest.post<Message>(`/channels/${channelId}/messages`, {
        body: toBody(pending, attachments),
      });

      // The gateway usually does this, unless it's reconnecting.
      if (isPending(channelId, nonce)) {
        dispatcher.dispatch('MESSAGE_CREATE', message);
      }
    } catch (error) {
      fail(pending, error);
    }
  };

  /** The ones after it would arrive without what they follow, so they fail too. */
  const fail = ({ channel_id: channelId, id: nonce }: Message, error: unknown) => {
    if (isAutomodError(error)) {
      const blocked = { reason: error.body.message, isEdit: false };

      dispatcher.dispatch('MESSAGE_BLOCKED', { channelId, messageId: nonce, blocked });
    }

    dispatcher.dispatch('MESSAGE_SEND_FAILED', { channelId, nonce, error: toSendError(error) });

    for (const other of [...waiting.values()].filter((message) => message.channel_id === channelId)) {
      waiting.delete(other.id);
      dispatcher.dispatch('MESSAGE_SEND_FAILED', { channelId, nonce: other.id });
    }
  };

  const send = (channelId: string, outgoing: OutgoingMessage) => {
    const author = stores.currentUser.getState().user;

    if (!author) {
      return;
    }

    const pending = createPendingMessage(channelId, author, outgoing);

    dispatcher.dispatch('MESSAGE_SEND_START', pending);
    waiting.set(pending.id, pending);

    void addToQueue(channelId, async () => {
      if (waiting.delete(pending.id)) {
        await deliver(pending);
      }
    });
  };

  /** Removes a message that was never sent. */
  const discard = ({ channel_id: channelId, id }: Message) => {
    waiting.delete(id);
    dispatcher.dispatch('MESSAGE_DELETE', { channel_id: channelId, id });
  };

  const changeReaction = async (
    message: Message,
    emoji: ReactionEmoji,
    [change, revert]:
      ['MESSAGE_REACTION_ADD', 'MESSAGE_REACTION_REMOVE'] | ['MESSAGE_REACTION_REMOVE', 'MESSAGE_REACTION_ADD'],
  ) => {
    const { channel_id: channelId, id: messageId } = message;
    const userId = stores.currentUser.getState().user?.id ?? '';
    const payload = { channel_id: channelId, message_id: messageId, user_id: userId, emoji };
    const path = `/channels/${channelId}/messages/${messageId}/reactions/${toEmojiPath(emoji)}/@me`;

    dispatcher.dispatch(change, payload);

    const save = () => (change === 'MESSAGE_REACTION_ADD' ? rest.put(path) : rest.delete(path));

    try {
      await save().catch((error: unknown) => {
        // Without the permission another try can't work.
        if (error instanceof APIError && error.status === FORBIDDEN) {
          throw error;
        }

        return save();
      });
    } catch (error) {
      dispatcher.dispatch(revert, payload);

      throw error;
    }
  };

  return {
    ...createLoadingActions(context),

    send,
    discard,

    /** Too many messages are waiting for the ones before them. */
    isQueueFull: () => waiting.size >= MAX_WAITING,

    /** Shows a message that only the user has. */
    addLocal: (message: Message) => dispatcher.dispatch('MESSAGE_CREATE_LOCAL', message),

    /** Takes away what AutoMod said about an edit. */
    dismissBlocked: ({ channel_id: channelId, id: messageId }: Message) => {
      dispatcher.dispatch('MESSAGE_BLOCKED', { channelId, messageId, blocked: null });
    },

    retry: (message: Message) => {
      discard(message);

      send(message.channel_id, {
        content: message.content,
        files: message.upload?.files,
        reply: message.referenced_message
          ? { message: message.referenced_message, mention: message.mentions.length > 0 }
          : undefined,
      });
    },

    edit: async (message: Message, content: string) => {
      const { channel_id: channelId, id: messageId } = message;

      try {
        await rest.patch(`/channels/${channelId}/messages/${messageId}`, {
          body: { content, allowed_mentions: getEditMentions(message) },
        });

        if (message.blockedByAutomod) {
          dispatcher.dispatch('MESSAGE_BLOCKED', { channelId, messageId, blocked: null });
        }
      } catch (error) {
        if (isAutomodError(error)) {
          const blocked = { reason: error.body.message, isEdit: true };

          dispatcher.dispatch('MESSAGE_BLOCKED', { channelId, messageId, blocked });
        }

        throw error;
      }
    },

    delete: ({ channel_id: channelId, id }: Message) => rest.delete(`/channels/${channelId}/messages/${id}`),

    /** Newest first. For more, `before` is the `pinned_at` of the last one. */
    getPins: (channelId: string, before?: string) => {
      return rest.get<{ items: MessagePin[]; has_more: boolean }>(`/channels/${channelId}/messages/pins`, {
        query: { limit: PINS_PER_PAGE, before },
      });
    },

    pin: ({ channel_id: channelId, id }: Message) => rest.put(`/channels/${channelId}/messages/pins/${id}`),
    unpin: ({ channel_id: channelId, id }: Message) => rest.delete(`/channels/${channelId}/messages/pins/${id}`),

    /** Hides the embeds for everyone. */
    suppressEmbeds: ({ channel_id: channelId, id, flags = 0 }: Message) => {
      return rest.patch(`/channels/${channelId}/messages/${id}`, {
        body: { flags: flags | MessageFlags.SuppressEmbeds },
      });
    },

    /** Waves at someone with one of Discord's stickers, as a reply when there's a message. */
    greet: (channelId: string, stickerId: string, message?: Message) => {
      return rest.post(`/channels/${channelId}/greet`, {
        body: {
          sticker_ids: [stickerId],
          ...(message && { message_reference: { channel_id: channelId, message_id: message.id } }),
        },
      });
    },

    /** Takes the vote back when there are no answers. The gateway updates the counts. */
    vote: ({ channel_id: channelId, id }: Message, answerIds: number[]) => {
      return rest.put(`/channels/${channelId}/polls/${id}/answers/@me`, { body: { answer_ids: answerIds } });
    },

    /** Some of the people who reacted with an emoji. */
    getReactors: ({ channel_id: channelId, id }: Message, emoji: ReactionEmoji, limit: number, isBurst = false) => {
      return rest.get<User[]>(`/channels/${channelId}/messages/${id}/reactions/${toEmojiPath(emoji)}`, {
        query: { limit, type: isBurst ? ReactionType.Super : ReactionType.Normal },
      });
    },

    addReaction: (message: Message, emoji: ReactionEmoji) => {
      return changeReaction(message, emoji, ['MESSAGE_REACTION_ADD', 'MESSAGE_REACTION_REMOVE']);
    },

    removeReaction: (message: Message, emoji: ReactionEmoji) => {
      return changeReaction(message, emoji, ['MESSAGE_REACTION_REMOVE', 'MESSAGE_REACTION_ADD']);
    },
  };
};
