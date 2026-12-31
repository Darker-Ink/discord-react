import { AllowedMentionsTypes, MessageFlags, MessageType, ReactionType } from 'discord-api-types/v10';
import type { HistoryPosition, ReactionEmoji } from '@core/events';
import { createSnowflake } from '@core/lib';
import type { Message, OutgoingFile, User } from '@core/types';
import type { ActionContext } from './context';
import { uploadFiles, type UploadedFile } from './uploads';

const PAGE_SIZE = 50;

const PINS_PER_PAGE = 50;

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

/** Runs what's added for a key one after the other, so messages arrive in the order they were sent. */
const createQueues = () => {
  const queues = new Map<string, Promise<void>>();

  return (key: string, run: () => Promise<void>) => {
    const next = (queues.get(key) ?? Promise.resolve()).then(run);

    queues.set(key, next);

    return next;
  };
};

export const createMessageActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const addToQueue = createQueues();

  const load = async (channelId: string, position: HistoryPosition, messageId?: string) => {
    if (stores.messages.getState().histories[channelId]?.isLoading) {
      return;
    }

    dispatcher.dispatch('MESSAGES_LOAD_START', { channelId });

    try {
      const messages = await rest.get<Message[]>(`/channels/${channelId}/messages`, {
        query: { limit: PAGE_SIZE, ...(position !== 'latest' && { [position]: messageId }) },
      });

      dispatcher.dispatch('MESSAGES_LOADED', {
        channelId,
        messages: messages.toReversed(),
        position,
        isComplete: messages.length < PAGE_SIZE,
      });
    } catch {
      dispatcher.dispatch('MESSAGES_LOAD_FAILED', { channelId });
    }
  };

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
    } catch {
      dispatcher.dispatch('MESSAGE_SEND_FAILED', { channelId, nonce });
    }
  };

  const send = (channelId: string, outgoing: OutgoingMessage) => {
    const author = stores.currentUser.getState().user;

    if (!author) {
      return;
    }

    const pending = createPendingMessage(channelId, author, outgoing);

    dispatcher.dispatch('MESSAGE_SEND_START', pending);
    void addToQueue(channelId, () => deliver(pending));
  };

  /** Removes a message that was never sent. */
  const discard = ({ channel_id: channelId, id }: Message) => {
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

    try {
      await (change === 'MESSAGE_REACTION_ADD' ? rest.put(path) : rest.delete(path));
    } catch {
      dispatcher.dispatch(revert, payload);
    }
  };

  return {
    /** `messageId` is where to continue from. It isn't used for the latest messages. */
    load,

    send,
    discard,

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

    edit: ({ channel_id: channelId, id }: Message, content: string) => {
      return rest.patch(`/channels/${channelId}/messages/${id}`, { body: { content } });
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
