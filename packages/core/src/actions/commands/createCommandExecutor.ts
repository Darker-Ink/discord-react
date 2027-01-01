import { ApplicationCommandType, InteractionType } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import type { InteractionAnswer, InteractionSender } from '@core/actions/interactions';
import type { SendQueue } from '@core/actions/messages/createSendQueue';
import { createUnarchiver } from '@core/actions/messages/unarchive';
import type { SettingsActions } from '@core/actions/settings';
import { toSendError, type OutgoingAttachment, type Uploader } from '@core/actions/uploads';
import { getCommandUseKey, getSubcommandPath } from '@core/commands';
import { SECOND } from '@core/constants';
import { wait } from '@core/lib';
import { findMessage } from '@core/stores';
import type { CommandApplication, Message, OutgoingCommand, SendError } from '@core/types';
import { createPendingCommand } from './createPendingCommand';

/** The message of an app that said it's done comes right after that, if there is one. */
const MESSAGE_DELAY = 5 * SECOND;

interface Tools {
  sender: InteractionSender;
  uploader: Uploader;
  queue: SendQueue;
  recordUse: SettingsActions['recordUse'];
}

interface Running {
  outgoing: OutgoingCommand;
  application: CommandApplication;
  controller: AbortController;
}

const toData = ({ command, values, targetId }: OutgoingCommand, attachments: OutgoingAttachment[]) => ({
  id: command.id,
  version: command.version,
  guild_id: command.guild_id,
  name: command.name,
  type: command.type,
  options: values ?? [],
  target_id: targetId,
  application_command: command,
  attachments: attachments.length > 0 ? attachments : undefined,
});

/** Uses commands of apps. The user sees the app think right away. */
export const createCommandExecutor = (context: ActionContext, { sender, uploader, queue, recordUse }: Tools) => {
  const { dispatcher, stores } = context;
  const unarchive = createUnarchiver(context);

  /** By nonce, until the app answered. What's shown doesn't have everything that's needed to try again. */
  const commands = new Map<string, Running>();

  const getUploadIds = ({ files = [] }: OutgoingCommand) => files.flatMap(({ uploadId }) => uploadId ?? []);

  const hide = (channelId: string, nonce: string) => {
    if (findMessage(stores.messages.getState().histories[channelId], nonce)) {
      dispatcher.dispatch('MESSAGE_DELETE', { channel_id: channelId, id: nonce });
    }
  };

  // When the user takes it back.
  dispatcher.subscribe('MESSAGE_DELETE', ({ id }) => {
    commands.get(id)?.controller.abort();
    commands.delete(id);
  });

  dispatcher.subscribe('LOGOUT', () => {
    commands.forEach(({ controller }) => controller.abort());
    commands.clear();
  });

  const count = ({ command, values }: OutgoingCommand) => {
    recordUse('command', getCommandUseKey(command, getSubcommandPath(values)));

    if (command.type === ApplicationCommandType.ChatInput) {
      recordUse('application', command.application_id);
    }
  };

  /** Goes after messages that are still being sent in the channel. */
  const post = (pending: Message, { outgoing, controller }: Running, attachments: OutgoingAttachment[]) => {
    const { channel_id: channelId, id: nonce } = pending;

    return new Promise<InteractionAnswer>((resolve, reject) => {
      queue.add(channelId, {
        id: nonce,

        run: async (signal) => {
          const { isSent, answer } = sender.start(
            {
              type: InteractionType.ApplicationCommand,
              application_id: outgoing.command.application_id,
              guild_id: stores.channels.getState().channels[channelId]?.guild_id,
              channel_id: channelId,
              data: toData(outgoing, attachments),
            },
            {
              nonce,
              signal: AbortSignal.any([signal, controller.signal]),

              onDelivered: (interactionId) => {
                dispatcher.dispatch('COMMAND_DELIVERED', { channelId, nonce, interactionId });
              },
            },
          );

          answer.then(resolve, reject);
          await isSent.catch(() => {});
        },
      });
    });
  };

  const run = async (pending: Message, running: Running): Promise<{ error?: SendError }> => {
    const { channel_id: channelId, id: nonce } = pending;
    const { files = [] } = running.outgoing;

    try {
      await unarchive(channelId);

      const attachments = await uploader.finish(channelId, files, (progress) => {
        dispatcher.dispatch('MESSAGE_UPLOAD_PROGRESS', { channelId, nonce, progress });
      });

      if (!commands.has(nonce)) {
        return {};
      }

      const { type } = await post(pending, running, attachments);

      uploader.forget(getUploadIds(running.outgoing));
      commands.delete(nonce);

      if (type === 'success') {
        await wait(MESSAGE_DELAY);
      }

      // Only messages take its place. Without one there's nothing to show.
      hide(channelId, nonce);

      return {};
    } catch (error) {
      if (!commands.has(nonce)) {
        return {};
      }

      const sendError = toSendError(error);

      dispatcher.dispatch('COMMAND_FAILED', { channelId, nonce, error: sendError });

      return { error: sendError };
    }
  };

  /** Resolves when the app answered, or when it failed. It doesn't reject. */
  const execute = async (channelId: string, application: CommandApplication, outgoing: OutgoingCommand) => {
    const { user } = stores.currentUser.getState();

    if (!user) {
      return {};
    }

    const files = outgoing.files?.map((file) => ({ uploadId: crypto.randomUUID(), ...file }));
    const running = { application, outgoing: { ...outgoing, files }, controller: new AbortController() };
    const pending = createPendingCommand(channelId, user, application, running.outgoing);

    count(outgoing);
    commands.set(pending.id, running);
    dispatcher.dispatch('MESSAGE_SEND_START', pending);

    return run(pending, running);
  };

  return {
    execute,

    /** Uses a command that failed again, with the same values. */
    retry: async ({ channel_id: channelId, id }: Message) => {
      const failed = commands.get(id);

      if (!failed) {
        return {};
      }

      hide(channelId, id);

      return execute(channelId, failed.application, failed.outgoing);
    },
  };
};
