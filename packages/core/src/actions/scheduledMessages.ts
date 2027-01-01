import { MessageFlags, Routes } from '@core/constants';
import type { OutgoingMessage, ScheduledMessage, ScheduleResult } from '@core/types';
import type { ActionContext } from './context';
import { createPendingMessage, parseSilent, toMessageBody } from './messages/toMessageBody';
import { toSendError, type Uploader } from './uploads';

export interface ScheduledMessageChanges {
  /** In milliseconds. */
  sendAt?: number;

  /** With `@silent` in front it's sent without a notification, and without it with one. */
  content?: string;
}

const toTimestamp = (time: number) => new Date(time).toISOString();

const toContentChange = (content: string, { create_args: { flags = 0 } }: ScheduledMessage) => {
  const { content: text, isSilent } = parseSilent(content);
  const others = flags & ~MessageFlags.SuppressNotifications;

  return { content: text, flags: isSilent ? others | MessageFlags.SuppressNotifications : others };
};

/** Messages that Discord sends later, also when the app is closed. In 10 minutes at the earliest. */
export const createScheduledMessageActions = ({ rest, dispatcher, stores }: ActionContext, uploader: Uploader) => {
  const getMessage = (id: string) => stores.scheduledMessages.getState().scheduledMessages[id];

  const toBody = async (channelId: string, outgoing: OutgoingMessage) => {
    const guildId = stores.channels.getState().channels[channelId]?.guild_id;
    const attachments = await uploader.finish(channelId, outgoing.files ?? [], () => undefined);
    const pending = createPendingMessage(channelId, guildId, stores.currentUser.getState().user!, outgoing);

    return {
      ...toMessageBody({ ...pending, nonce: undefined }, outgoing, attachments),
      attachments,
      mobile_network_type: undefined,
      tts: undefined,
    };
  };

  return {
    /** Puts all of them in the store. Discord doesn't say when one was sent, so do it whenever they're opened. */
    load: async () => {
      dispatcher.dispatch('SCHEDULED_MESSAGES_LOAD_START');

      try {
        const messages = await rest.get<ScheduledMessage[]>(Routes.me.scheduledMessages);

        dispatcher.dispatch('SCHEDULED_MESSAGES_LOADED', { messages });
      } catch {
        dispatcher.dispatch('SCHEDULED_MESSAGES_LOAD_FAILED');
      }
    },

    /** `sendAt` is in milliseconds. It doesn't reject, the result has the error. */
    schedule: async (channelId: string, outgoing: OutgoingMessage, sendAt: number): Promise<ScheduleResult> => {
      const files = outgoing.files?.map((file) => ({ uploadId: crypto.randomUUID(), ...file })) ?? [];

      try {
        const body = await toBody(channelId, { ...outgoing, files });

        const message = await rest.post<ScheduledMessage>(Routes.me.scheduledMessages, {
          body: { ...body, channel_id: channelId, scheduled_timestamp: toTimestamp(sendAt) },
        });

        uploader.forget(files.map(({ uploadId }) => uploadId));
        dispatcher.dispatch('SCHEDULED_MESSAGE_CHANGE', { message });

        return { message };
      } catch (error) {
        return { error: toSendError(error) };
      }
    },

    edit: async (id: string, { sendAt, content }: ScheduledMessageChanges) => {
      const known = getMessage(id);

      const message = await rest.patch<ScheduledMessage>(Routes.me.scheduledMessage(id), {
        body: {
          scheduled_timestamp: sendAt && toTimestamp(sendAt),
          ...(content !== undefined && known && toContentChange(content, known)),
        },
      });

      dispatcher.dispatch('SCHEDULED_MESSAGE_CHANGE', { message });
    },

    sendNow: async (id: string) => {
      await rest.post(Routes.me.sendScheduledMessage(id));
      dispatcher.dispatch('SCHEDULED_MESSAGE_REMOVED', { id });
    },

    cancel: async (id: string) => {
      await rest.delete(Routes.me.scheduledMessage(id));
      dispatcher.dispatch('SCHEDULED_MESSAGE_REMOVED', { id });
    },
  };
};
