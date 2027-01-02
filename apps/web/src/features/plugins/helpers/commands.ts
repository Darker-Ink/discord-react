import { intl, t } from '@discord/i18n';
import type { PluginCommand, PluginCommandOption, PluginHelpers } from '@discord/plugin-api';
import type { ApplicationCommand } from 'discord-mana';
import type { useCommands } from '@/features/commands/hooks/useCommands';
import type { runCommand } from '@/features/commands/lib/runCommand';
import { describePluginError } from '@/features/plugins/lib/PluginError';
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
    const { patch, get } = tools;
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

        const say = (text: string) => get('@/shared/lib/clyde', 'sayAsClyde')(channel.id, text);

        const run = async () => {
          try {
            const answer = await command.run({ channel, values: values as never });

            if (answer) {
              say(answer);
            }
          } catch (error) {
            // What it asked for can fail without the plugin being broken, so only this command did.
            console.error(error);
            say(intl.formatToPlainString(t.CLIENT_PLUGIN_COMMAND_FAILED, { error: describePluginError(error) }));
          }
        };

        void run();

        return undefined;
      },
    );

    return () => {
      undoRun();
      undoList();
    };
  };
