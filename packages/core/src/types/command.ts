import type {
  APIApplicationCommand,
  APIApplicationCommandOption,
  APIApplicationCommandOptionChoice,
  APIModalInteractionResponseCallbackComponent,
  ApplicationCommandOptionType,
} from 'discord-api-types/v10';
import type { OutgoingFile, SendError } from './message';
import type { User } from './user';

/** Who can use a command. What's not in here isn't decided by it. */
export interface CommandPermissions {
  /** For the user themself. */
  user?: boolean;

  /** By role id. */
  roles?: Record<string, boolean>;

  /** By channel id. */
  channels?: Record<string, boolean>;
}

export type CommandOption = APIApplicationCommandOption;

export type CommandChoice = APIApplicationCommandOptionChoice & { name_localized?: string };

/** A command of an app. Its names in the user's language are in `name_localized`, when they're different. */
export interface Command extends Omit<APIApplicationCommand, 'options'> {
  options?: CommandOption[];
  permissions?: CommandPermissions;
}

export interface CommandApplication {
  id: string;
  name: string;
  description?: string;
  icon: string | null;
  flags?: string;
  bot?: User;

  /** For its `bot`, which Discord only sends with the commands of one app. */
  bot_id?: string;

  /** For commands that don't have their own. */
  permissions?: CommandPermissions;
}

export interface CommandIndex {
  applications: CommandApplication[];
  commands: Command[];
}

/** Where commands come from: the apps of a server, of a DM or of the user, or one app. */
export type CommandSource = { type: 'guild' | 'channel' | 'application'; id: string } | { type: 'user' };

/** What the user filled in. Options of a subcommand are inside of it. */
export interface CommandValue {
  name: string;
  type: ApplicationCommandOptionType;

  /** For a file, its place in `files`. */
  value?: string | number | boolean;

  options?: CommandValue[];

  /** The one that the user is typing in, for autocomplete. */
  focused?: boolean;
}

export interface OutgoingCommand {
  command: Command;
  values?: CommandValue[];

  /** For options that take a file. */
  files?: OutgoingFile[];

  /** The user or message that a command from their menu is used on. */
  targetId?: string;
}

/** The command that an app's message is the answer to, with what was filled in. */
export interface UsedCommand {
  id: string;
  name: string;
  name_localized?: string;
  type: number;
  version?: string;
  application_command?: Command;
  options?: CommandValue[];
}

/** A form that an app opened. */
export interface InteractionForm {
  /** Of the interaction that opened it. */
  id: string;

  nonce?: string;
  channel_id: string;
  custom_id: string;
  application: CommandApplication;
  title: string;
  components: APIModalInteractionResponseCallbackComponent[];

  /** The people, roles and channels that are picked at the start. */
  resolved?: Record<string, unknown>;
}

/** What's filled in, in the same order as the form. Rows and labels have the others inside. */
export interface FormValue {
  type: number;
  custom_id?: string;
  value?: string | boolean | null;

  /** For files, their places in the list of files. */
  values?: (string | number)[] | null;

  component?: FormValue;
  components?: FormValue[];
}

/** A button or menu that was used. */
export interface SentComponent {
  nonce: string;
  customId: string;
  values?: string[];
  status: 'sending' | 'failed';
  error?: SendError;
}
