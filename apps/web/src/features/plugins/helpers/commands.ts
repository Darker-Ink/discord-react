import type { PluginCommand, PluginCommandOption, PluginHelpers } from '@discord/plugin-api';
import type { ApplicationCommand } from 'discord-mana';
import type { useCommands } from '@/features/commands/hooks/useCommands';
import type { runCommand } from '@/features/commands/lib/runCommand';
import type { AppParts } from '@/features/plugins/lib/appParts';
import type { HelperTools } from './types';

const getOptionType = (
  type: PluginCommandOption['type'],
  { ApplicationCommandOptionType: Types }: AppParts['mana'],
) => {
  const types = {
    text: Types.STRING,
    number: Types.NUMBER,
    switch: Types.BOOLEAN,
    user: Types.USER,
    channel: Types.CHANNEL,
  };

  return types[type];
};

let lastId = 0;

const toCommand = (id: string, { name, description, options = [] }: PluginCommand, { getPart }: HelperTools) => {
  const mana = getPart('mana');

  const toOption = (option: PluginCommandOption) => ({
    name: option.name,
    displayName: option.name,
    type: getOptionType(option.type, mana),
    description: option.description,
    displayDescription: option.description,
    required: option.isRequired ?? false,
  });

  return {
    id,
    untranslatedName: name,
    displayName: name,
    untranslatedDescription: description,
    displayDescription: description,
    applicationId: mana.BuiltInSectionId.BUILT_IN,
    type: mana.ApplicationCommandType.CHAT,
    inputType: mana.ApplicationCommandInputType.BUILT_IN,
    options: options.map(toOption),
  } satisfies ApplicationCommand;
};

export const createAddCommand =
  (tools: HelperTools): PluginHelpers['addCommand'] =>
  (command) => {
    const { patch, get, onFailure } = tools;
    const id = `plugin-${(lastId += 1)}`;
    let made: ApplicationCommand | null = null;

    const undoList = patch<typeof useCommands>(
      '@/features/commands/hooks/useCommands',
      'useCommands',
      (useOriginal) => (channel, options) => {
        const props = useOriginal(channel, options);

        // There are none while the text doesn't start like a command.
        if (!props.builtInCommands || props.canOnlyUseTextCommands) {
          return props;
        }

        made ??= toCommand(id, command, tools);

        return { ...props, builtInCommands: [...props.builtInCommands, made] };
      },
    );

    const undoRun = patch<typeof runCommand>(
      '@/features/commands/lib/runCommand',
      'runCommand',
      (original) => (channel, submitted) => {
        if (submitted.command.id !== id) {
          return original(channel, submitted);
        }

        const values = Object.fromEntries(submitted.options.map(({ name, value }) => [name, value]));

        const run = async () => {
          const answer = await command.run({ channel, values: values as never });

          if (answer) {
            get('@/shared/lib/clyde', 'sayAsClyde')(channel.id, answer);
          }
        };

        run().catch(onFailure);

        return undefined;
      },
    );

    return () => {
      undoRun();
      undoList();
    };
  };
