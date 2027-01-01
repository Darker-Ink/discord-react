import { ApplicationCommandOptionType, InteractionType } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import type { InteractionSender } from '@core/actions/interactions';
import { getInnerValues } from '@core/commands';
import type { CommandChoice, CommandValue, OutgoingCommand } from '@core/types';

/** Some apps send numbers as text. */
const toChoice = (choice: CommandChoice, focused: CommandValue): CommandChoice => {
  return focused.type === ApplicationCommandOptionType.Integer
    ? ({ ...choice, value: Number(choice.value) } as CommandChoice)
    : choice;
};

/** Asks apps for suggestions while the user types. */
export const createAutocompleter = ({ stores }: ActionContext, sender: InteractionSender) => {
  /** One value has to be `focused`, with the text so far. Rejects when the app doesn't answer. */
  return async (channelId: string, { command, values = [] }: OutgoingCommand): Promise<CommandChoice[]> => {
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
};
