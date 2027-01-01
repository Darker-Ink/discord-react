import { Routes, type MessageReference } from '@discord/core';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
import type { PollRequest } from './pollDraft';

const SUBMIT_FEEDBACK = 4;

/** For a message that AutoMod shouldn't have blocked. Discord gets the message. */
export const reportAutomodMistake = (guildId: string, { channel_id, id }: MessageReference) => {
  return request('POST', Routes.autoMod.alertAction(guildId), {
    body: { channel_id, message_id: id, alert_action_type: SUBMIT_FEEDBACK },
  });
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
    throw error.cause;
  }
};
