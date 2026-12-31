import {
  MessageFlags,
  type APIAttachment,
  type APIMessage,
  type APIReactionEmoji,
  type APIUser,
  type MessageReaction,
} from 'discord-mana';
import { request } from '@/shared/lib/request';
import type { ForwardReference } from './forward';
import type { MessageReference } from './messages';
import type { PollRequest } from './pollDraft';

const messagePath = ({ channel_id, id }: MessageReference) => `/channels/${channel_id}/messages/${id}` as const;

const pinPath = ({ channel_id, id }: MessageReference) => `/channels/${channel_id}/messages/pins/${id}` as const;

export const deleteMessage = (message: MessageReference) => request('DELETE', messagePath(message));

export const pinMessage = (message: MessageReference) => request('PUT', pinPath(message));

export const unpinMessage = (message: MessageReference) => request('DELETE', pinPath(message));

export const editMessage = (message: MessageReference, content: string) => {
  return request('PATCH', messagePath(message), { body: { content } });
};

export const publishMessage = (message: MessageReference) => request('POST', `${messagePath(message)}/crosspost`);

/** How many servers follow an announcement channel. */
export const loadFollowerCount = async (channelId: string) => {
  const stats = await request<{ guilds_following: number } | undefined>('GET', `/channels/${channelId}/follower-stats`);

  return stats?.guilds_following ?? 0;
};

export const removeEmbeds = (message: MessageReference & Pick<APIMessage, 'flags'>) => {
  const flags = (message.flags ?? 0) | MessageFlags.SuppressEmbeds;

  return request('PATCH', messagePath(message), { body: { flags } });
};

/** Removes every attachment that isn't in the list. */
export const keepAttachments = (message: MessageReference, attachments: APIAttachment[]) => {
  return request('PATCH', messagePath(message), { body: { attachments } });
};

export const removeAllReactions = (message: MessageReference) => {
  return request('DELETE', `${messagePath(message)}/reactions`);
};

export const moveScheduledMessage = (scheduledMessageId: string, date: Date) => {
  return request('PATCH', `/users/@me/scheduled-messages/${scheduledMessageId}`, {
    body: { scheduled_timestamp: date.toISOString() },
  });
};

export const createReminder = ({ channel_id, id }: MessageReference, dueAt: Date) => {
  return request('PUT', `/users/@me/saved-messages/${channel_id}/${id}`, { body: { due_at: dueAt.toISOString() } });
};

const PEOPLE_PER_PAGE = 100;

export interface PeoplePage {
  people: APIUser[];
  hasMore: boolean;
}

const toPage = (people: APIUser[] = []): PeoplePage => ({ people, hasMore: people.length === PEOPLE_PER_PAGE });

/** The way the API wants an emoji in a path: `name:id`, or the emoji itself. */
const toEmojiPath = ({ id, name }: APIReactionEmoji) => encodeURIComponent(id ? `${name}:${id}` : (name ?? ''));

export const loadReactionPeople = async (
  message: MessageReference,
  { emoji, type }: MessageReaction,
  after?: string,
): Promise<PeoplePage> => {
  const people = await request<APIUser[] | undefined>(
    'GET',
    `${messagePath(message)}/reactions/${toEmojiPath(emoji)}`,
    {
      query: { limit: PEOPLE_PER_PAGE, after, type },
    },
  );

  return toPage(people);
};

export const removeReaction = (message: MessageReference, { emoji, type }: MessageReaction, userId: string) => {
  return request('DELETE', `${messagePath(message)}/reactions/${toEmojiPath(emoji)}/${type}/${userId}`);
};

export const endPoll = ({ channel_id, id }: MessageReference) => {
  return request('POST', `/channels/${channel_id}/polls/${id}/expire`);
};

export const loadPollVoters = async (
  { channel_id, id }: MessageReference,
  answerId: number,
  after?: string,
): Promise<PeoplePage> => {
  const response = await request<{ users: APIUser[] } | undefined>(
    'GET',
    `/channels/${channel_id}/polls/${id}/answers/${answerId}`,
    { query: { limit: PEOPLE_PER_PAGE, after } },
  );

  return toPage(response?.users);
};

export interface NewMessage {
  content?: string;
  flags?: number;
  poll?: PollRequest;
  message_reference?: ForwardReference;
}

/** Sends a message now, or schedules it. */
export const sendMessage = (channelId: string, message: NewMessage, scheduledFor?: Date) => {
  if (!scheduledFor) {
    return request('POST', `/channels/${channelId}/messages`, { body: message });
  }

  return request('POST', '/users/@me/scheduled-messages', {
    body: { ...message, channel_id: channelId, scheduled_timestamp: scheduledFor.toISOString() },
  });
};

export const sendPoll = (channelId: string, poll: PollRequest, scheduledFor?: Date) => {
  return sendMessage(channelId, { poll }, scheduledFor);
};

/** Gives the DM channel with a user, and creates it if there isn't one. */
export const openDirectMessage = async (userId: string) => {
  const channel = await request<{ id: string }>('POST', '/users/@me/channels', { body: { recipients: [userId] } });

  return channel.id;
};

/** Tells Discord that its filter was wrong. This sends them the media. */
export const reportNotSensitive = (
  message: MessageReference,
  attachments: Pick<APIAttachment, 'id' | 'filename'>[],
  isOwnUpload: boolean,
) => {
  const report = {
    channel_id: message.channel_id,
    message_id: message.id,
    attachment_ids: attachments.map(({ id }) => id),
  };

  return isOwnUpload
    ? request('POST', '/attachments/sender-report-false-positive', {
        body: { ...report, filenames: attachments.map(({ filename }) => filename) },
      })
    : request('POST', '/attachments/report-false-positive', { body: { ...report, embed_ids: [] } });
};
