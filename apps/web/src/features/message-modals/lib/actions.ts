import { Routes } from '@discord/core';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
import type { PollRequest } from './pollDraft';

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
    throw error.cause;
  }
};
