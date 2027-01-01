import { InteractionType } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import { toSendError, type Uploader } from '@core/actions/uploads';
import { Routes } from '@core/constants';
import { createSnowflake } from '@core/lib';
import type { Command, CommandValue, FormValue, Message, OutgoingFile } from '@core/types';
import { createUnarchiver } from '@core/actions/messages/unarchive';
import type { InteractionSender } from './createInteractionSender';

export { createInteractionSender, type InteractionAnswer, type InteractionSender } from './createInteractionSender';
export { InteractionError } from './interactionError';

export interface ComponentInteraction {
  component_type: number;
  custom_id: string;

  /** What's picked in a select menu. */
  values?: string[];
}

/** The command that an app's message is the answer to, with what was filled in. */
export interface UsedCommand {
  id: string;
  name: string;
  name_localized?: string;
  type: number;
  version: string;
  application_command?: Command;
  options?: CommandValue[];
}

export const createInteractionActions = (context: ActionContext, sender: InteractionSender, uploader: Uploader) => {
  const { rest, dispatcher, stores } = context;
  const unarchive = createUnarchiver(context);

  const getForm = () => stores.interactions.getState().form;

  return {
    /**
     * Presses a button or picks something in a message. Rejects when the app doesn't answer. Nothing happens while
     * another one of the message is still waiting for its answer.
     */
    sendComponent: async (message: Message, guildId: string | undefined, data: ComponentInteraction) => {
      const { id: messageId, channel_id: channelId } = message;

      if (stores.interactions.getState().components[messageId]?.status === 'sending') {
        return;
      }

      const nonce = createSnowflake();

      dispatcher.dispatch('COMPONENT_SEND_START', {
        messageId,
        nonce,
        customId: data.custom_id,
        values: data.values,
      });

      try {
        await unarchive(channelId);

        await sender.send(
          {
            type: InteractionType.MessageComponent,
            guild_id: guildId,
            channel_id: channelId,
            message_id: messageId,
            message_flags: message.flags ?? 0,
            application_id: message.application_id ?? message.author.id,
            data,
          },
          { nonce },
        );

        dispatcher.dispatch('COMPONENT_SEND_END', { messageId, nonce });
      } catch (error) {
        dispatcher.dispatch('COMPONENT_SEND_END', { messageId, nonce, error: toSendError(error) });

        throw error;
      }
    },

    /** Sends the form that's open, and closes it when the app took it. The store has the error when it didn't. */
    submitForm: async (components: FormValue[], files: OutgoingFile[] = []) => {
      const form = getForm();

      if (!form || form.status === 'sending') {
        return;
      }

      const { id, custom_id: customId, channel_id: channelId, application } = form;

      dispatcher.dispatch('FORM_SEND_START');

      try {
        const attachments = await uploader.finish(channelId, files, () => {});

        await sender.send({
          type: InteractionType.ModalSubmit,
          application_id: application.id,
          guild_id: stores.channels.getState().channels[channelId]?.guild_id,
          channel_id: channelId,
          data: {
            id,
            custom_id: customId,
            components,
            attachments: attachments.length > 0 ? attachments : undefined,
          },
        });

        // The answer can be another form.
        if (getForm()?.id === id) {
          dispatcher.dispatch('FORM_CLOSE');
        }
      } catch (error) {
        if (getForm()?.id === id) {
          dispatcher.dispatch('FORM_SEND_FAILED', { error: toSendError(error) });
        }
      }
    },

    closeForm: () => dispatcher.dispatch('FORM_CLOSE'),

    /** For using a command again. */
    getUsedCommand: ({ channel_id: channelId, id }: Message) => {
      return rest.get<UsedCommand>(Routes.messages.interactionData(channelId, id));
    },
  };
};
