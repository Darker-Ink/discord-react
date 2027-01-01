import { Routes } from '@core/constants';
import { InteractionType } from 'discord-api-types/v10';
import type { InteractionResult } from '@core/events';
import { createSnowflake } from '@core/lib';
import type { Message } from '@core/types';
import type { ActionContext } from './context';

/** Discord gives apps 3 seconds and then says that it failed. This is for when it doesn't say anything. */
const RESULT_TIMEOUT = 10_000;

export interface ComponentInteraction {
  component_type: number;
  custom_id: string;

  /** What's picked in a select menu. */
  values?: string[];
}

export const createInteractionActions = ({ rest, dispatcher }: ActionContext) => {
  let sessionId: string | undefined;

  dispatcher.subscribe('READY', (ready) => {
    sessionId = ready.sessionId;
  });

  const waitForResult = (nonce: string) => {
    const { promise, resolve, reject } = Promise.withResolvers<void>();

    const settle = (finish: () => void) => (result: InteractionResult) => {
      if (result.nonce === nonce) {
        finish();
      }
    };

    const timer = setTimeout(reject, RESULT_TIMEOUT);
    const stopSuccess = dispatcher.subscribe('INTERACTION_SUCCESS', settle(resolve));
    const stopFailure = dispatcher.subscribe('INTERACTION_FAILURE', settle(reject));

    return promise.finally(() => {
      clearTimeout(timer);
      stopSuccess();
      stopFailure();
    });
  };

  return {
    /** Presses a button or picks something in a message. Rejects when the app doesn't answer. */
    sendComponent: async (message: Message, guildId: string | undefined, data: ComponentInteraction) => {
      const nonce = createSnowflake();
      const result = waitForResult(nonce);

      const request = rest.post(Routes.messages.interactions, {
        body: {
          type: InteractionType.MessageComponent,
          nonce,
          guild_id: guildId,
          channel_id: message.channel_id,
          message_id: message.id,
          message_flags: message.flags ?? 0,
          application_id: message.application_id ?? message.author.id,
          session_id: sessionId,
          data,
        },
      });

      await Promise.all([request, result]);
    },
  };
};
