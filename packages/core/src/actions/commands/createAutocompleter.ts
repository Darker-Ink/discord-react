import { ApplicationCommandOptionType, InteractionType } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import type { InteractionSender } from '@core/actions/interactions';
import { getInnerValues, getSubcommandPath } from '@core/commands';
import { createRecentMap } from '@core/lib';
import type { CommandChoice, CommandValue, OutgoingCommand } from '@core/types';

/** Going back to a text from before doesn't ask the app again. */
const MAX_REMEMBERED = 100;

/** Apps can look at what else is filled in, so it's part of the question. */
const getQuestion = (channelId: string, { command, values = [] }: OutgoingCommand) => {
  const answers = getInnerValues(values).map(({ name, value, focused }) => [name, value, focused]);

  return JSON.stringify([channelId, command.id, command.version, getSubcommandPath(values), answers]);
};

/** Some apps send numbers as text. */
const toChoice = (choice: CommandChoice, focused: CommandValue): CommandChoice => {
  return focused.type === ApplicationCommandOptionType.Integer
    ? ({ ...choice, value: Number(choice.value) } as CommandChoice)
    : choice;
};

/** Asks apps for suggestions while the user types. */
export const createAutocompleter = ({ dispatcher, stores }: ActionContext, sender: InteractionSender) => {
  const answers = createRecentMap<Promise<CommandChoice[]>>(MAX_REMEMBERED);

  const clear = () => answers.keys().forEach((key) => answers.delete(key));

  dispatcher.subscribe('READY', clear);
  dispatcher.subscribe('LOGOUT', clear);

  const ask = async (channelId: string, { command, values = [] }: OutgoingCommand) => {
    const focused = getInnerValues(values).find((value) => value.focused);

    if (!focused) {
      return [];
    }

    const { choices = [] } = await sender.send({
      type: InteractionType.ApplicationCommandAutocomplete,
      application_id: command.application_id,
      guild_id: stores.channels.getState().channels[channelId]?.guild_id,
      channel_id: channelId,
      data: {
        id: command.id,
        version: command.version,
        guild_id: command.guild_id,
        name: command.name,
        type: command.type,
        options: values,
        application_command: command,
      },
    });

    return choices.map((choice) => toChoice(choice, focused));
  };

  /** One value has to be `focused`, with the text so far. Rejects when the app doesn't answer. */
  return (channelId: string, outgoing: OutgoingCommand): Promise<CommandChoice[]> => {
    const question = getQuestion(channelId, outgoing);
    const answer = answers.get(question) ?? ask(channelId, outgoing);

    answers.set(question, answer);
    answer.catch(() => answers.delete(question));

    return answer;
  };
};
