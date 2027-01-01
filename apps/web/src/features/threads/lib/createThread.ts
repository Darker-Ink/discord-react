import { APIError, ErrorCode, type Channel, type Message, type NewThread } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import type { StarterMessage } from '@/features/composer';
import { client } from '@/shared/lib/client';
import { openCreatedThread } from './openThread';
import { threadAlerts } from './threadAlerts';

interface ThreadToCreate extends NewThread {
  /** The one that it starts from. */
  source?: Message;

  message: StarterMessage;
}

/** What's wrong with the name, if that's why it failed. */
const getNameError = (error: APIError) => {
  if (error.code === ErrorCode.AutomodTitleBlocked) {
    return error.serverMessage ?? undefined;
  }

  return error.fields.name === undefined ? undefined : intl.string(t.FORM_THREAD_NAME_REQUIRED_ERROR);
};

/** Makes the thread, goes there and sends its first message. */
export const createThread = async (channel: Channel, { source, message, ...thread }: ThreadToCreate) => {
  try {
    const threadId = await client.threads.create(channel.id, thread, source);

    client.drafts.saveThread(channel.id, null);
    client.drafts.clear(channel.id, 'thread');
    AccessibilityAnnouncer.announce(intl.string(t.THREAD_CREATED_A11Y_ANNOUNCEMENT));
    openCreatedThread(channel.id, threadId);
    client.messages.send(threadId, message);

    return { isCreated: true };
  } catch (error) {
    const nameError = error instanceof APIError ? getNameError(error) : undefined;
    const isTooSoon = error instanceof APIError && error.code === ErrorCode.SlowmodeRateLimited;

    if (!nameError && !isTooSoon) {
      void threadAlerts.createFailed.open({ error });
    }

    return { isCreated: false, nameError };
  }
};
