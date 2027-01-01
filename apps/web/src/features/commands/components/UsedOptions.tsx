import type { Channel, CommandOption, CommandValue } from '@discord/core';
import { ApplicationCommandOptionType } from 'discord-mana';
import { Fragment } from 'react';
import { UsedText } from './UsedText';
import { UsedValue } from './UsedValue';

interface UsedOptionsProps {
  values: CommandValue[] | undefined;

  /** What the command takes. */
  options: CommandOption[] | undefined;

  channel: Channel;
}

type LocalizedOption = CommandOption & { name_localized?: string };

const hasOwnOptions = ({ type }: CommandValue) => {
  return type === ApplicationCommandOptionType.SUB_COMMAND || type === ApplicationCommandOptionType.SUB_COMMAND_GROUP;
};

/** What was filled in for a command, with subcommands as words in between. */
export const UsedOptions = ({ values = [], options = [], channel }: UsedOptionsProps) =>
  values.map((value) => {
    const option = options.find(({ name }) => name === value.name) as LocalizedOption | undefined;
    const name = option?.name_localized ?? value.name;

    if (hasOwnOptions(value)) {
      return (
        <Fragment key={value.name}>
          {' '}
          <UsedText>{name}</UsedText>

          <UsedOptions
            values={value.options}
            options={option && 'options' in option ? (option.options as CommandOption[]) : undefined}
            channel={channel}
          />
        </Fragment>
      );
    }

    return (
      <Fragment key={value.name}>
        <UsedText> {name}: </UsedText>
        <UsedValue value={value} option={option} channel={channel} />
      </Fragment>
    );
  });
