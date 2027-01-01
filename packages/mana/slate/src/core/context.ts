import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import type { MarkdownRules } from '@discord-mana/markdown/internal';
import type { CodeHighlightSpan } from './types';
import type {
  APIApplicationCommand,
  APIApplicationCommandApplication,
  APIApplicationCommandInteractionDataOption,
  APIApplicationCommandOptionChoice,
  ApplicationCommand,
  ApplicationCommandOption,
  ApplicationCommandSection,
  CommandUseScore,
} from './applicationCommands';
import type { ApplicationCommandStore } from './applicationCommandStore';
import type { APIResolvedChannel, APIResolvedRole, APIResolvedUser, MessageResolvers } from '@discord-mana/messages';

/** A custom emoji the editor can insert or convert `:name:` into. */
export interface EditorCustomEmoji {
  id: string;
  name: string;
  animated?: boolean;
  /** Emojis that must be typed with colons keep them in their name (`:name:`), like the client. */
  require_colons?: boolean;
  /** Server name, shown next to the emoji in autocomplete. */
  guildName?: string;
  /** Whether the emoji can be used here (autocomplete grays out ones that can't). */
  available?: boolean;
}

/** A unicode emoji for autocomplete: `names[0]` is its shortcode (`thumbsup`). */
export interface EditorUnicodeEmoji {
  names: string[];
  surrogates: string;
}

/** What the autocomplete resolver gets for an option with `autocomplete: true` (the client's autocomplete interaction). */
export interface ApplicationCommandAutocompleteRequest {
  command: APIApplicationCommand;
  /** The option being typed in. */
  option: ApplicationCommandOption;
  query: string;
  /** Every filled option, the typed one marked `focused`, nested under the subcommand like the interaction. */
  options: APIApplicationCommandInteractionDataOption[];
}

/**
 * Everything the client's editor reads from its stores: users, members, roles and channels for pills and
 * autocomplete, emoji for `:name:` and the emoji autocomplete. The `MessageResolvers` shapes (users, roles,
 * channels, emoji URLs) are shared with message rendering, so one object can feed both.
 */
export interface EditorResolvers extends MessageResolvers {
  /** Custom emoji by name, for turning a typed `:name:` into an emoji. */
  resolveCustomEmoji?: (name: string) => EditorCustomEmoji | null | undefined;
  /**
   * Emoji autocomplete results for a query (the text after `:`). Left out (or without `unicode`), the unicode emoji
   * come from the built-in emoji table. Results are ranked like the client's.
   */
  searchEmojis?: (query: string) => { custom: EditorCustomEmoji[]; unicode?: EditorUnicodeEmoji[] };
  /** Server roles by position, for turning a typed `@Role name` into a role mention. */
  getRoles?: () => APIResolvedRole[];
  /** False leaves `@everyone` and `@here` out of the autocomplete. */
  canMentionEveryone?: () => boolean;
  /** Whether `+:` at the start suggests reactions for the last message (on by default). */
  canAddReactions?: () => boolean;
  /** Members who can be mentioned here (server members or DM recipients) for typed `@username`. */
  getMentionableUsers?: () => APIResolvedUser[];
  /** Channels for typed `#channel-name` and the `#` autocomplete. */
  getChannels?: () => APIResolvedChannel[];
  /** Slash commands for the `/` picker, when the `applicationCommands` prop is left out. */
  getApplicationCommands?: () => APIApplicationCommand[] | null | undefined;
  /** The applications the commands belong to, when the `applications` prop is left out. */
  getApplications?: () => APIApplicationCommandApplication[] | null | undefined;
  /** Who a command's option can be: everybody in the server, also who can't see the channel. */
  searchOptionUsers?: (query: string) => APIResolvedUser[];
  searchOptionRoles?: (query: string) => APIResolvedRole[];
  searchOptionChannels?: (query: string, channelTypes?: number[]) => APIResolvedChannel[];
  /** Starts with a file before the command is sent. `cancel` is called when it's taken out again. */
  uploadOptionFile?: (file: File) => { id: string; cancel: () => void } | null | undefined;
  /** The icon next to a channel, like one with a lock. */
  getChannelIcon?: (channel: APIResolvedChannel) => ComponentType<{ className?: string }> | null | undefined;
  /** An application's icon in the picker (the client uses its bot's avatar first). */
  getApplicationCommandIconURL?: (
    application: APIApplicationCommandApplication,
    size: number,
  ) => string | null | undefined;
  /** Choices for an option with `autocomplete: true` as the user types (what the bot would answer). */
  getApplicationCommandAutocomplete?: (
    request: ApplicationCommandAutocompleteRequest,
  ) =>
    | APIApplicationCommandOptionChoice[]
    | null
    | undefined
    | Promise<APIApplicationCommandOptionChoice[] | null | undefined>;
  /**
   * What one of the client's own commands finds for a text, to pick instead of sending the command. Null while it loads;
   * then give other resolvers when it's there. Undefined for commands that don't find anything.
   */
  searchWithCommand?: (command: ApplicationCommand, text: string) => CommandFinds | null | undefined;
  /** Clicking a user or role pill (the client opens the user's or role's popout). */
  onMentionClick?: (mention: { type: 'user' | 'role'; id: string }, event: React.MouseEvent<HTMLElement>) => void;
}

export interface CommandFind {
  key: string;
  /** The picture. It can move while the user is at it. */
  render: (isActive: boolean) => ReactNode;
  /** These are for rows. */
  name?: string;
  note?: string;
  group?: string;
}

export interface CommandFinds {
  title: ReactNode;
  /** Large pictures next to each other, or rows with a small one. */
  layout: 'pictures' | 'rows';
  items: CommandFind[];
  /** With Tab it's only put into the input. */
  onPick: (index: number, isInsert: boolean) => void;
}

/** The chat input's commands: the picked command's state and the commands it can pick from. */
export interface ApplicationCommandContext {
  store: ApplicationCommandStore;
  commands: ApplicationCommand[];
  sections: ApplicationCommandSection[];
  loading: boolean;
  getUseScore: CommandUseScore;
  /** How the user writes numbers. */
  locale: string;
  /** Replies only take the client's own commands that change the text. */
  canOnlyUseText: boolean;
}

export interface EditorContextValue {
  guildId?: string | null;
  applicationCommands?: ApplicationCommandContext | null;
  channelId?: string | null;
  resolvers: EditorResolvers;
  /** Markdown rules the text is styled with; defaults to the chat's full rule set. */
  rules?: MarkdownRules;
  /**
   * Syntax highlighting for code blocks: spans per line (class names from `codeHighlightClasses`), or null to
   * leave the code plain. The client highlights with a tree-sitter WebAssembly build that isn't bundled here.
   */
  highlightCode?: (code: string, lang: string) => CodeHighlightSpan[][] | null;
}

export const EditorResolversContext = createContext<EditorContextValue>({ resolvers: {} });

EditorResolversContext.displayName = 'EditorResolversContext';

export const useEditorContext = () => useContext(EditorResolversContext);
