import { Routes, type MessageReference } from '@discord-react/core';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
import { UserError } from '@/features/modals';
import type { PollRequest } from './pollDraft';

export const moveScheduledMessage = (scheduledMessageId: string, date: Date) => {
  return request('PATCH', Routes.me.scheduledMessage(scheduledMessageId), {
    body: { scheduled_timestamp: date.toISOString() },
  });
};

export const createReminder = ({ channel_id, id }: MessageReference, dueAt: Date) => {
  return request('PUT', Routes.me.savedMessage(channel_id, id), { body: { due_at: dueAt.toISOString() } });
};

/** Sends a poll now, or schedules it. */
export const sendPoll = async (channelId: string, poll: PollRequest, scheduledFor?: Date) => {
  if (scheduledFor) {
    await request('POST', Routes.me.scheduledMessages, {
      body: { content: '', flags: 0, poll, channel_id: channelId, scheduled_timestamp: scheduledFor.toISOString() },
    });

    return;
  }

  const { error } = await client.messages.send(channelId, { content: '', poll });

  if (error) {
    throw new UserError(error.message ?? 'Something went wrong! Please try again later.');
  }
};
