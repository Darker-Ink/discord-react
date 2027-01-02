import type { History, Message, OutgoingMessage } from '@discord/core';
import type { PluginHelpers } from '@discord/plugin-api';
import type { useStream } from '@/features/messages/hooks/useStream';
import type { HelperTools } from './types';

export const createBeforeSend =
  ({ patchMethod, getPart, onAppReady, onFailure }: HelperTools): PluginHelpers['beforeSend'] =>
  (change) => {
    const undos: (() => void)[] = [];
    let isStopped = false;

    /** The message is still sent when the plugin fails, like it was written. */
    const changeSafely = async (message: OutgoingMessage, channelId: string, isEdit: boolean) => {
      try {
        return await change(message, { channelId, isEdit });
      } catch (error) {
        onFailure(error);

        return message;
      }
    };

    onAppReady(() => {
      if (isStopped) {
        return;
      }

      const { messages } = getPart('client');

      undos.push(
        patchMethod(messages, 'send', (send) => async (channelId, outgoing) => {
          const message = await changeSafely(outgoing, channelId, false);

          return message ? send(channelId, message) : {};
        }),

        patchMethod(messages, 'edit', (edit) => async (edited, content) => {
          const message = await changeSafely({ content }, edited.channel_id, true);

          return message ? edit(edited, message.content) : (edited as Message);
        }),
      );
    });

    return () => {
      isStopped = true;
      undos.forEach((undo) => undo());
    };
  };

/** Keeps what it returned for as long as the input is used. */
const remember = <Input extends object, Result>(compute: (input: Input) => Result) => {
  const results = new WeakMap<Input, { result: Result }>();

  return (input: Input) => {
    const known = results.get(input) ?? { result: compute(input) };

    results.set(input, known);

    return known.result;
  };
};

export const createBeforeShow =
  ({ patch, onFailure }: HelperTools): PluginHelpers['beforeShow'] =>
  (change) => {
    const changeMessage = remember((message: Message) => {
      try {
        return change(message);
      } catch (error) {
        onFailure(error);

        return message;
      }
    });

    const changeHistory = remember((history: History): History => {
      const messages = history.messages.map(changeMessage);

      return { ...history, messages: messages.filter((message) => message !== null) };
    });

    return patch<typeof useStream>(
      '@/features/messages/hooks/useStream',
      'useStream',
      (useOriginal) => (options) => useOriginal({ ...options, history: changeHistory(options.history) }),
    );
  };
