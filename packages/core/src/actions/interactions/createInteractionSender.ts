import type { ActionContext } from '@core/actions/context';
import { ErrorCode, Routes } from '@core/constants';
import { createSnowflake } from '@core/lib';
import { APIError } from '@core/rest';
import type { CommandChoice } from '@core/types';
import { createTimeoutError, InteractionError } from './interactionError';

/** Discord gives apps 3 seconds and then says that it failed. This is for when it doesn't say anything. */
const RESULT_TIMEOUT = 10_000;

/** In the errors of a field, when a command was changed after it was loaded. */
const OUTDATED = /^INTERACTION_APPLICATION_COMMAND_INVALID(_VERSION)?$/;

/** What the app did. */
export interface InteractionAnswer {
  type: 'success' | 'message' | 'form' | 'choices';
  choices?: CommandChoice[];
}

export interface Interaction {
  type: number;
  application_id: string;
  guild_id?: string;
  channel_id: string;
  data: object;

  [name: string]: unknown;
}

export interface SendInteractionOptions {
  nonce?: string;
  signal?: AbortSignal;

  /** The app has it, and has some time to answer. */
  onDelivered?: (interactionId: string) => void;
}

interface Waiting {
  onDelivered?: (interactionId: string) => void;
  resolve: (answer: InteractionAnswer) => void;
  reject: (error: unknown) => void;
}

/** The first code in the errors of the fields. */
const findErrorCode = (errors: unknown): string | undefined => {
  if (typeof errors !== 'object' || errors === null) {
    return undefined;
  }

  const { _errors: own, ...fields } = errors as { _errors?: { code?: string }[] };

  return own?.[0]?.code ?? Object.values(fields).map(findErrorCode).find(Boolean);
};

const isOutdated = (error: unknown) => {
  return (
    error instanceof APIError &&
    (error.code === ErrorCode.UnknownIntegration || OUTDATED.test(findErrorCode(error.body.errors) ?? ''))
  );
};

/** Sends interactions and waits for what the app does. The answers come over the gateway. */
export const createInteractionSender = ({ rest, dispatcher }: ActionContext) => {
  const waiting = new Map<string, Waiting>();
  let sessionId: string | undefined;

  const find = (nonce: string | number | null | undefined) => waiting.get(String(nonce));

  dispatcher.subscribe('READY', (ready) => {
    sessionId = ready.sessionId;
  });

  dispatcher.subscribe('INTERACTION_CREATE', ({ id, nonce }) => find(nonce)?.onDelivered?.(id));
  dispatcher.subscribe('INTERACTION_SUCCESS', ({ nonce }) => find(nonce)?.resolve({ type: 'success' }));
  dispatcher.subscribe('INTERACTION_MODAL_CREATE', ({ nonce }) => find(nonce)?.resolve({ type: 'form' }));
  dispatcher.subscribe('MESSAGE_CREATE', ({ nonce }) => find(nonce)?.resolve({ type: 'message' }));

  dispatcher.subscribe('APPLICATION_COMMAND_AUTOCOMPLETE_RESPONSE', ({ nonce, choices }) => {
    find(nonce)?.resolve({ type: 'choices', choices });
  });

  dispatcher.subscribe('INTERACTION_FAILURE', ({ nonce, reason_code: reason }) => {
    find(nonce)?.reject(new InteractionError(reason));
  });

  const post = async (interaction: Interaction, nonce: string, signal?: AbortSignal) => {
    try {
      await rest.post(Routes.messages.interactions, {
        body: { ...interaction, session_id: sessionId, nonce },
        signal,
      });
    } catch (error) {
      if (isOutdated(error)) {
        dispatcher.dispatch('COMMANDS_OUTDATED', { applicationId: interaction.application_id });
      }

      throw error;
    }
  };

  /** `isSent` resolves when Discord has it, and `answer` when the app did something. */
  const start = (interaction: Interaction, options: SendInteractionOptions = {}) => {
    const { nonce = createSnowflake(), signal, onDelivered } = options;
    const { promise, resolve, reject } = Promise.withResolvers<InteractionAnswer>();
    const timer = setTimeout(() => reject(createTimeoutError()), RESULT_TIMEOUT);
    const isSent = post(interaction, nonce, signal);

    waiting.set(nonce, { onDelivered, resolve, reject });
    isSent.catch(reject);

    const answer = promise.finally(() => {
      clearTimeout(timer);
      waiting.delete(nonce);
    });

    return { isSent, answer };
  };

  return {
    start,

    /** Resolves when the app answered, and rejects when it didn't. */
    send: (interaction: Interaction, options?: SendInteractionOptions) => start(interaction, options).answer,
  };
};

export type InteractionSender = ReturnType<typeof createInteractionSender>;
