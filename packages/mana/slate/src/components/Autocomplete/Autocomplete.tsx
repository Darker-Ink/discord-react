import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import clsx from 'clsx';
import {
  AdvancedScrollerThin,
  AppReferencePositionLayer,
  Avatar,
  AvatarSizes,
  Clickable,
  Heading,
  ListNavigatorContainer,
  ListNavigatorItem,
  ListNavigatorProvider,
  Spinner,
  Text,
  useListNavigator,
  type AdvancedScrollerHandle,
  useRenderWindow,
} from '@discord-mana/components';
import {
  AnnouncementsIcon,
  ChatIcon,
  FolderIcon,
  ForumIcon,
  ImageIcon,
  StageIcon,
  TextIcon,
  ThreadIcon,
  VoiceNormalIcon,
} from '@discord-mana/icons';
import {
  findUnicodeEmojis,
  getDefaultAvatarURL,
  EmojiSpriteImage,
  type APIResolvedChannel,
  type APIResolvedRole,
  type APIResolvedUser,
} from '@discord-mana/messages';
import type { ChatInputType } from '../../chatInputTypes';
import {
  ApplicationCommandInputType,
  ApplicationCommandOptionType,
  BOOLEAN_CHOICES,
  CommandScoreMethod,
  createPlaceholderCommands,
  fuzzyMatch,
  getCommandOptionText,
  parseCommandQuery,
  queryApplicationCommands,
  queryChoices,
  toInteractionOptions,
  type ApplicationCommand,
  type ApplicationCommandOption,
  type ApplicationCommandOptionChoice,
  type ApplicationCommandSection,
  type CommandOptionValues,
} from '../../core/applicationCommands';
import { createMentionResolver } from '../../core/plugins/withApplicationCommands';
import {
  type CommandFinds,
  useEditorContext,
  type EditorCustomEmoji,
  type ApplicationCommandContext,
  type EditorResolvers,
  type EditorUnicodeEmoji,
} from '../../core/context';
import { formatChannelMention, getUserTag } from '../../core/serialize';
import { useAutocompleteI18n } from '../../i18n/autocompleteI18n';
import {
  ApplicationCommandItem,
  ApplicationCommandItemPlaceholder,
} from '../ApplicationCommands/ApplicationCommandItem';
import emptyStyles from '../ApplicationCommands/EmptyAutocompleteResults.module.css';
import noResultsStyles from '../ApplicationCommands/NoAutocompleteResults.module.css';
import type { ChannelEditorHandle } from '../ChannelTextArea/ChannelEditor';
import { useCaretRect } from './useCaretRect';
import styles from './Autocomplete.module.css';
import findsStyles from './CommandFinds.module.css';
import { PictureFinds } from './PictureFinds';
import rowStyles from './AutocompleteRow.module.css';

// The chat input's autocomplete (the client's ChannelAutocomplete): `@` mentions, `#` channels, `:` emoji, `/`
// commands, and once a command is picked its options and their choices. The rows are the client's AutocompleteRow
// pieces in a list attached above the input. Arrow keys move, Tab and Enter pick.

export interface AutocompleteHandle {
  onTabOrEnter: (isEnter: boolean) => boolean;
  onSpace: () => boolean;
  onMoveSelection: (delta: number) => boolean;
  onMaybeShowAutocomplete: () => void;
  /** Returns true when the list was open. */
  onHideAutocomplete: () => boolean;
}

export interface AutocompleteProps {
  ref?: Ref<AutocompleteHandle>;
  editorRef: RefObject<ChannelEditorHandle | null>;
  type: ChatInputType;
  textValue: string;
  targetRef: RefObject<HTMLElement | null>;
  editorHeight: number;
  /** The input's scrolling container; a tall input leaves less room for the list. */
  editorScrollerRef?: RefObject<HTMLElement | null>;
  /** The height of the bars floating above the input. */
  barsHeight?: number;
  onPopupChange?: (popup: { id: string | null; activeDescendant: string | null }) => void;
  /** Picking a reaction sends it right away. */
  onSendMessage: (text: string) => void;
}

type Emoji = (EditorCustomEmoji & { kind: 'custom' }) | (EditorUnicodeEmoji & { kind: 'unicode'; name: string });

interface MentionGlobal {
  text: string;
  description: 'MENTION_EVERYONE_AUTOCOMPLETE_DESCRIPTION' | 'MENTION_HERE_AUTOCOMPLETE_DESCRIPTION';
}

interface CommandEntry {
  command: ApplicationCommand;
  section?: ApplicationCommandSection | null;
}

type Query =
  | {
      type: 'MENTIONS';
      text: string;
      users: APIResolvedUser[];
      globals: MentionGlobal[];
      roles: APIResolvedRole[];
      usersDenied: boolean;
      hideDescription: boolean;
    }
  | { type: 'CHANNELS'; text: string; channels: APIResolvedChannel[]; forCommandOption: boolean }
  | { type: 'EMOJIS' | 'REACTIONS'; text: string; emojis: Emoji[] }
  | { type: 'COMMANDS'; text: string; entries: CommandEntry[] }
  | {
      type: 'COMMAND_OPTIONS';
      text: string;
      required: ApplicationCommandOption[];
      optional: ApplicationCommandOption[];
    }
  | { type: 'FINDS'; text: string; finds: CommandFinds | null }
  | { type: 'CHOICES'; text: string; choices: ApplicationCommandOptionChoice[]; isLoading: boolean; isError: boolean };

const FocusMode = { AUTO: 0, AUTO_WHEN_FILTERED: 1, MANUAL: 2 } as const;

const MAX_RESULTS = 10;
// The client suggests 10 emoji next to stickers and 50 without them; this input has no stickers.
const MAX_EMOJI_RESULTS = 50;

// How tall the list gets above the input, and in a layer at the caret.
const MAX_HEIGHT = 490;
const LAYER_HEIGHT = 245;
const SMALL_LAYER_HEIGHT = 200;
const MAX_COMMAND_RESULTS = 20;
const LOADING_CHOICES = 5;

const GLOBALS: MentionGlobal[] = [
  { text: '@everyone', description: 'MENTION_EVERYONE_AUTOCOMPLETE_DESCRIPTION' },
  { text: '@here', description: 'MENTION_HERE_AUTOCOMPLETE_DESCRIPTION' },
];

const resultCount = (query: Query) => {
  switch (query.type) {
    case 'MENTIONS':
      return query.users.length + query.globals.length + query.roles.length;
    case 'CHANNELS':
      return query.channels.length;
    case 'EMOJIS':
    case 'REACTIONS':
      return query.emojis.length;
    case 'COMMANDS':
      return query.entries.length;
    case 'COMMAND_OPTIONS':
      return query.required.length + query.optional.length;
    case 'CHOICES':
      return query.choices.length;
    case 'FINDS':
      return query.finds == null ? 0 : query.finds.items.length;
  }
};

const focusMode = (query: Query) => (query.type === 'COMMAND_OPTIONS' ? FocusMode.AUTO_WHEN_FILTERED : FocusMode.AUTO);

const isLoading = (query: Query) =>
  (query.type === 'CHOICES' && query.isLoading) || (query.type === 'FINDS' && query.finds == null);

const getQueryKey = (query: Query) => `${query.type}\0${query.text}\0${isLoading(query)}`;

const showsEmpty = (query: Query) => query.type === 'CHOICES';

export const rowId = (index: number | null) => (index != null ? `autocomplete-${index}` : null);
const titleId = (id: string) => `autocomplete-${id}-title`;

const AutocompleteIdContext = createContext<{ id: string }>({ id: '' });

AutocompleteIdContext.displayName = 'AutocompleteIdContext';

export interface AutocompleteRowProps {
  index: number;
  selected: boolean;
  small?: boolean;
  /** Next to each other, without space around what's in them. */
  isHorizontal?: boolean;
  selectable?: boolean;
  className?: string;
  onClick: (index: number) => void;
  onHover: (index: number) => void;
  children: ReactNode | ((hovered: boolean) => ReactNode);
}

/** A row of the autocomplete: an option in the list navigator (or a row that can't be picked). */
export const AutocompleteRow = ({
  index,
  selected,
  small,
  isHorizontal = false,
  selectable = true,
  className: rowClassName,
  onClick,
  onHover,
  children,
}: AutocompleteRowProps) => {
  const [hovered, setHovered] = useState(false);
  const className = clsx(
    rowStyles.clickable,
    rowClassName,
    isHorizontal ? rowStyles.autocompleteRowHorizontal : rowStyles.autocompleteRowVertical,
    small && rowStyles.autocompleteRowVerticalSmall,
  );
  const content = <div className={rowStyles.base}>{typeof children === 'function' ? children(hovered) : children}</div>;
  if (!selectable)
    return (
      <div className={className} id={rowId(index) ?? undefined} role="none">
        {content}
      </div>
    );
  return (
    <ListNavigatorItem id={`${index}`}>
      {(itemProps) => (
        <Clickable
          {...itemProps}
          className={className}
          id={rowId(index) ?? undefined}
          onClick={() => onClick(index)}
          onMouseMove={() => {
            setHovered(true);
            if (!selected) onHover(index);
          }}
          onMouseLeave={() => setHovered(false)}
          role="option"
          aria-selected={selected}
        >
          {content}
        </Clickable>
      )}
    </ListNavigatorItem>
  );
};

AutocompleteRow.displayName = 'AutocompleteRow';

const Row = AutocompleteRow;

const RowContent = ({ children }: { children: ReactNode }) => (
  <div className={rowStyles.autocompleteRowContent}>{children}</div>
);
RowContent.displayName = 'AutocompleteRowContent';

const RowPrimary = ({ children }: { children: ReactNode }) => (
  <div className={rowStyles.autocompleteRowContentPrimary}>{children}</div>
);
RowPrimary.displayName = 'AutocompleteRowContentPrimary';

const RowIcon = ({ children }: { children: ReactNode }) => (
  <div className={rowStyles.autocompleteRowIcon}>{children}</div>
);
RowIcon.displayName = 'AutocompleteRowIcon';

const RowHeading = ({ children }: { children: ReactNode }) => (
  <Text className={rowStyles.autocompleteRowHeading} color="interactive-text-active" variant="body-md/normal">
    {children}
  </Text>
);
RowHeading.displayName = 'AutocompleteRowHeading';

const RowSecondary = ({ children }: { children: ReactNode }) => (
  <Text className={rowStyles.autocompleteRowContentSecondary} color="interactive-text-default" variant="body-xs/normal">
    {children}
  </Text>
);
RowSecondary.displayName = 'AutocompleteRowContentSecondary';

// The client's Generic row: a name and an optional description.
const GenericRowContent = ({ text, description }: { text: ReactNode; description?: ReactNode }) => (
  <RowContent>
    <RowPrimary>
      <RowHeading>{text}</RowHeading>
    </RowPrimary>
    {description != null ? <RowSecondary>{description}</RowSecondary> : null}
  </RowContent>
);
GenericRowContent.displayName = 'AutocompleteGenericRowContent';

// A row while choices load: a gray bar of random width.
const LoadingRow = () => {
  const [width] = useState(() => 60 + Math.floor(Math.random() * 61));
  return (
    <div className={rowStyles.base} aria-busy>
      <RowContent>
        <RowPrimary>
          <RowHeading>
            <div className={rowStyles.autocompletePlaceholder} style={{ width }} />
          </RowHeading>
        </RowPrimary>
      </RowContent>
    </div>
  );
};
LoadingRow.displayName = 'AutocompleteLoadingRow';

const Divider = () => (
  <div className={clsx(rowStyles.clickable, rowStyles.autocompleteRowVertical, rowStyles.dividerContainer)} role="none">
    <div className={rowStyles.base}>
      <div className={rowStyles.divider} />
    </div>
  </div>
);
Divider.displayName = 'AutocompleteDivider';

const Title = ({ title }: { title: ReactNode }) => {
  const { id } = useContext(AutocompleteIdContext);
  return (
    <div className={rowStyles.base}>
      <Heading id={titleId(id)} className={rowStyles.contentTitle} variant="body-xs/semibold">
        {title}
      </Heading>
    </div>
  );
};
Title.displayName = 'AutocompleteTitle';

/** The message an empty list shows (choices that failed to load or that match nothing). */
const EmptyResults = ({ message, className }: { message: string; className?: string }) => (
  <div className={className}>
    <div className={emptyStyles.wrapper}>
      <div>{message}</div>
    </div>
  </div>
);
EmptyResults.displayName = 'AutocompleteEmptyResults';

const title = (query: string, prefix: string, withQuery: (query: string) => string, withoutQuery: string) =>
  query.length > 0 ? withQuery(prefix + query) : withoutQuery;

const CATEGORY = 4;

const CHANNEL_ICONS: Record<number, typeof TextIcon> = {
  0: TextIcon,
  2: VoiceNormalIcon,
  [CATEGORY]: FolderIcon,
  5: AnnouncementsIcon,
  10: ThreadIcon,
  11: ThreadIcon,
  12: ThreadIcon,
  13: StageIcon,
  15: ForumIcon,
  16: ImageIcon,
};

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Best matches first: the exact name, then whole words, then prefixes, each by name.
const rankEmojis = (query: string, emojis: Emoji[]) => {
  const lower = query.toLowerCase();
  const escaped = escapeRegExp(lower);
  const prefix = new RegExp(`^${escaped}`, 'i');
  const word = new RegExp(`(^|_|[A-Z])${escaped}s?([A-Z]|_|$)`);
  const score = ({ name }: Emoji) => {
    const lowerName = name.toLowerCase();
    return (
      1 +
      4 * Number(lowerName === lower) +
      (word.test(lowerName) || word.test(name) ? 2 : 0) +
      Number(prefix.test(name))
    );
  };
  return emojis
    .map((emoji, index) => ({ emoji, index, score: score(emoji) }))
    .sort(
      (a, b) =>
        b.score - a.score || (a.emoji.name < b.emoji.name ? -1 : a.emoji.name > b.emoji.name ? 1 : a.index - b.index),
    )
    .map(({ emoji }) => emoji);
};

const startsWith = (query: string, ...names: (string | null | undefined)[]) =>
  names.some((name) => name != null && name.toLowerCase().startsWith(query.toLowerCase()));

// Which mentions an option of a command takes (the client's mention permissions per option type).
const mentionPermissions = (option: ApplicationCommandOption | null) => {
  if (option == null)
    return { users: true, roles: true, everyone: true, here: true, channels: true, hideDescription: false };
  const string = option.type === ApplicationCommandOptionType.STRING;
  const users = string || option.type === ApplicationCommandOptionType.USER || option.type === 9;
  const roles = string || option.type === ApplicationCommandOptionType.ROLE || option.type === 9;
  return {
    users,
    roles,
    everyone: string || roles,
    here: string,
    channels: string || option.type === ApplicationCommandOptionType.CHANNEL,
    hideDescription: true,
  };
};

const toChoices = (choices: { name: string; name_localized?: string; value: string | number }[]) =>
  choices.map((choice) => ({ ...choice, displayName: choice.name_localized ?? choice.name }));

/** How long the user has to stop typing before the app is asked again. The first time it's asked right away. */
const SUGGESTION_DELAY = 500;

interface SuggestionQuestion {
  command: ApplicationCommand;
  option: ApplicationCommandOption;
  query: string;
  values: CommandOptionValues;
}

// Asks the app of a command for choices, like the client: with the first text, and then once the user pauses.
const useAutocompleteRequests = (resolvers: EditorResolvers, context: ApplicationCommandContext | null) => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waiting = useRef<SuggestionQuestion | null>(null);
  const { guildId } = useEditorContext();

  const ask = ({ command, option, query, values }: SuggestionQuestion) => {
    const resolve = resolvers.getApplicationCommandAutocomplete;
    const store = context?.store;
    if (store == null) return;
    const valueContext = {
      getAutocompleteChoices: store.getLatestAutocompleteChoices,
      resolveMention: createMentionResolver(resolvers),
      guildId,
      locale: context?.locale,
    };
    const options = toInteractionOptions(command, values, valueContext, { name: option.name, query });
    let leaf = options;
    while (leaf.length === 1 && leaf[0].options != null) leaf = leaf[0].options;
    const others = leaf.filter(({ focused }) => !focused).map(({ name, value }) => `${name}=${value}`);
    const requestId = store.requestAutocomplete(option.name, query, others.join('\0'));
    if (requestId == null) return;
    if (resolve == null || command.rootCommand == null) {
      store.answerAutocomplete(requestId, []);
      return;
    }
    const { rootCommand } = command;
    Promise.resolve()
      .then(() => resolve({ command: rootCommand, option, query, options }))
      .then(
        (choices) => store.answerAutocomplete(requestId, toChoices(choices ?? [])),
        () => store.failAutocomplete(requestId),
      );
  };
  const askRef = useRef(ask);
  useEffect(() => {
    askRef.current = ask;
  });

  useEffect(
    () => () => {
      if (timer.current != null) clearTimeout(timer.current);
    },
    [],
  );
  return useCallback((question: SuggestionQuestion) => {
    if (timer.current == null) askRef.current(question);
    else {
      clearTimeout(timer.current);
      waiting.current = question;
    }
    timer.current = setTimeout(() => {
      timer.current = null;
      if (waiting.current != null) askRef.current(waiting.current);
      waiting.current = null;
    }, SUGGESTION_DELAY);
  }, []);
};

const NO_STORE = { subscribe: () => () => {}, getVersion: () => 0 };

export const Autocomplete = ({
  ref,
  editorRef,
  type,
  textValue,
  targetRef,
  editorHeight,
  editorScrollerRef,
  barsHeight = 0,
  onPopupChange,
  onSendMessage,
}: AutocompleteProps) => {
  const view = useRenderWindow();
  const { resolvers, guildId, applicationCommands } = useEditorContext();
  const store = applicationCommands?.store ?? null;
  const storeVersion = useSyncExternalStore((store ?? NO_STORE).subscribe, (store ?? NO_STORE).getVersion);
  const [query, setQuery] = useState<Query | null>(null);
  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shownKeyRef = useRef<string | null>(null);
  // What the list was closed for. It stays closed until that changes.
  const dismissedRef = useRef<{ text: string; version: number } | null>(null);
  const scrollerRef = useRef<AdvancedScrollerHandle>(null);
  // The client's ids look like `uid_42`.
  const id = `uid_${useId().replace(/[^a-z0-9]/gi, '')}`;
  const requestAutocomplete = useAutocompleteRequests(resolvers, applicationCommands ?? null);
  const askedKeyRef = useRef<string | null>(null);

  const runQuery = useCallback((): Query | null => {
    const editor = editorRef.current;
    if (editor == null) return null;
    const { word: currentWord, isAtStart } = editor.getCurrentWord();
    // Options also suggest while a part of the text is selected.
    const word = currentWord ?? '';
    const commands = applicationCommands;
    const activeCommand = commands?.store.getActiveCommand() ?? null;
    const activeOption = commands?.store.getActiveOption() ?? null;
    const permissions = mentionPermissions(activeOption);
    const commandsEnabled = type.commands?.enabled === true && commands != null;

    const choicesQuery = (): Query | null => {
      if (!commandsEnabled || activeCommand == null || activeOption == null) return null;
      const isBoolean = activeOption.type === ApplicationCommandOptionType.BOOLEAN;
      if (
        !isBoolean &&
        !activeOption.autocomplete &&
        !(activeOption.choices != null && activeOption.choices.length > 0)
      )
        return null;
      const optionText = getCommandOptionText(
        { [activeOption.name]: editor.getCurrentCommandOptionValue() },
        activeOption.name,
      );
      if (activeOption.autocomplete) {
        const key = `${activeCommand.id}\0${activeOption.name}\0${optionText}`;
        if (askedKeyRef.current !== key) {
          askedKeyRef.current = key;
          requestAutocomplete({
            command: activeCommand,
            option: activeOption,
            query: optionText,
            values: editor.getCommandOptionValues(),
          });
        }
        if (commands.store.hasAutocompleteFailed())
          return { type: 'CHOICES', text: optionText, choices: [], isLoading: false, isError: true };
        const choices = commands.store.getAutocompleteChoices(activeOption.name, optionText);
        if (choices == null) return { type: 'CHOICES', text: optionText, choices: [], isLoading: true, isError: false };
        return { type: 'CHOICES', text: optionText, choices, isLoading: false, isError: false };
      }
      return {
        type: 'CHOICES',
        text: optionText,
        choices: queryChoices(optionText, isBoolean ? BOOLEAN_CHOICES : (activeOption.choices ?? [])),
        isLoading: false,
        isError: false,
      };
    };

    const findsQuery = (): Query | null => {
      if (!commandsEnabled || activeCommand == null || activeOption == null) return null;
      const optionText = getCommandOptionText(
        { [activeOption.name]: editor.getCurrentCommandOptionValue() },
        activeOption.name,
      ).trim();
      const finds = optionText === '' ? undefined : resolvers.searchWithCommand?.(activeCommand, optionText);
      return finds === undefined ? null : { type: 'FINDS', text: optionText, finds };
    };

    const isPick = activeOption != null && activeOption.type !== ApplicationCommandOptionType.STRING;
    const searchUsers = isPick ? (resolvers.searchOptionUsers ?? resolvers.searchUsers) : resolvers.searchUsers;
    const searchRoles = isPick ? (resolvers.searchOptionRoles ?? resolvers.searchRoles) : resolvers.searchRoles;
    const searchChannels = isPick
      ? (resolvers.searchOptionChannels ?? resolvers.searchChannels)
      : resolvers.searchChannels;

    const mentionsQuery = (text: string): Query => {
      const users = permissions.users
        ? (
            searchUsers?.(text) ??
            (resolvers.getMentionableUsers?.() ?? []).filter((user) =>
              startsWith(text, user.username, user.global_name, resolvers.resolveMember?.(user.id)?.nick),
            )
          ).slice(0, MAX_RESULTS)
        : [];
      const roles =
        guildId != null && permissions.roles
          ? (searchRoles?.(text) ?? (resolvers.getRoles?.() ?? []).filter((role) => startsWith(text, role.name))).slice(
              0,
              MAX_RESULTS - users.length,
            )
          : [];
      // An option takes `@everyone` from anybody. Both only fill up what the people and roles leave free.
      const mayMentionAll = activeOption != null || resolvers.canMentionEveryone?.() !== false;
      const globals =
        guildId != null && permissions.roles && mayMentionAll
          ? GLOBALS.filter(
              (global) =>
                (global.text === '@here' ? permissions.here : permissions.everyone) &&
                fuzzyMatch(text.toLowerCase(), global.text.slice(1)),
            ).slice(0, Math.max(MAX_RESULTS - users.length - roles.length, 0))
          : [];
      return {
        type: 'MENTIONS',
        text,
        users,
        globals,
        roles,
        usersDenied: !permissions.users,
        hideDescription:
          permissions.hideDescription && activeCommand?.inputType !== ApplicationCommandInputType.BUILT_IN_TEXT,
      };
    };

    const channelsQuery = (text: string): Query => ({
      type: 'CHANNELS',
      text,
      channels: (
        searchChannels?.(text, isPick ? activeOption.channelTypes : undefined) ??
        (resolvers.getChannels?.() ?? []).filter((channel) => startsWith(text, channel.name))
      )
        .filter(
          (channel) =>
            (isPick || channel.type !== CATEGORY) &&
            (activeOption?.channelTypes == null || activeOption.channelTypes.includes(channel.type)),
        )
        .slice(0, MAX_RESULTS),
      forCommandOption: isPick,
    });

    const choices = choicesQuery() ?? findsQuery();
    if (choices != null) return choices;
    if (commandsEnabled && !isAtStart && activeCommand?.options != null && activeOption == null) {
      const text = word.toLocaleLowerCase();
      const states = commands.store.getOptionStates();
      const options = activeCommand.options.filter(
        (option) => option.displayName.startsWith(text) && !states[option.name]?.hasValue,
      );
      if (options.length > 0)
        return {
          type: 'COMMAND_OPTIONS',
          text,
          required: options.filter((option) => option.required),
          optional: options.filter((option) => !option.required),
        };
    }
    let matched: Query | null = null;
    if (word.length > 0) {
      const sentinel = word[0];
      const text = word.slice(1).toLocaleLowerCase();
      const searchEmojis = (name: string) => {
        const results = resolvers.searchEmojis?.(name);
        return rankEmojis(name, [
          ...(results?.unicode ?? findUnicodeEmojis(name)).map((emoji) => ({
            ...emoji,
            kind: 'unicode' as const,
            name: emoji.names[0],
          })),
          ...(results?.custom ?? []).map((emoji) => ({ ...emoji, kind: 'custom' as const })),
        ]).slice(0, MAX_EMOJI_RESULTS);
      };
      if (word.startsWith('+:')) {
        const name = text.slice(1);
        if (isAtStart && type.autocomplete?.addReactionShortcut === true && resolvers.canAddReactions?.() !== false)
          matched = { type: 'REACTIONS', text: name, emojis: searchEmojis(name) };
      } else if (sentinel === ':' && text.length > 1) matched = { type: 'EMOJIS', text, emojis: searchEmojis(text) };
      else if (sentinel === '#' && guildId != null && permissions.channels) matched = channelsQuery(text);
      else if (
        sentinel === '@' &&
        type.users?.allowMentioning !== false &&
        (permissions.users || permissions.roles || permissions.everyone)
      )
        matched = mentionsQuery(text);
    }
    if (matched == null && commandsEnabled && activeCommand == null && textValue.startsWith('/')) {
      const text = textValue.substring(1);
      if (text.length === 0) return null;
      const parsed = parseCommandQuery(text);
      const { commands: found, descriptors } = queryApplicationCommands({
        commands: commands.commands,
        sections: commands.sections,
        text: parsed.text,
        scoreMethod: CommandScoreMethod.COMMAND_OR_APPLICATION,
        getUseScore: commands.getUseScore,
      });
      let list: ApplicationCommand[] = commands.loading ? [...found, ...createPlaceholderCommands(3)] : found;
      if (parsed.hasSpaceTerminator) {
        const name = parsed.text.trim();
        list = list.filter((command) => command.displayName === name || command.displayName.startsWith(name + ' '));
      }
      return {
        type: 'COMMANDS',
        text: text.toLocaleLowerCase(),
        entries: list.slice(0, MAX_COMMAND_RESULTS).map((command) => ({
          command,
          section: descriptors.find((section) => section.id === command.applicationId),
        })),
      };
    }
    // An option that takes a user, role or channel searches as you type, without `@` or `#`; other kinds of
    // suggestions don't show in it.
    if (commandsEnabled && activeOption != null) {
      const optionType =
        activeOption.type === ApplicationCommandOptionType.CHANNEL
          ? 'CHANNELS'
          : activeOption.type === ApplicationCommandOptionType.USER ||
              activeOption.type === ApplicationCommandOptionType.ROLE ||
              activeOption.type === ApplicationCommandOptionType.MENTIONABLE
            ? 'MENTIONS'
            : null;
      if (matched == null && optionType != null)
        return optionType === 'CHANNELS' ? channelsQuery(word) : mentionsQuery(word);
      if (matched != null && optionType != null && matched.type !== optionType) return null;
    }
    return matched;
  }, [
    applicationCommands,
    editorRef,
    guildId,
    requestAutocomplete,
    resolvers,
    textValue,
    type.autocomplete?.addReactionShortcut,
    type.commands?.enabled,
    type.users?.allowMentioning,
  ]);

  const navigator = useListNavigator({
    id: 'channel-autocomplete',
    isEnabled: visible,
    useVirtualFocus: true,
    setFocus: (_selector, itemId) => setSelectedIndex(Number(itemId)),
    scrollToStart: () => Promise.resolve(),
    scrollToEnd: () => Promise.resolve(),
  });
  const { setFocus } = navigator;

  const update = useCallback(() => {
    const next = runQuery();
    if (next?.type !== 'CHOICES') askedKeyRef.current = null;
    const shown = next != null && (resultCount(next) > 0 || isLoading(next) || showsEmpty(next));
    setQuery(next);
    setVisible(shown);
    const key = shown && next != null ? getQueryKey(next) : null;
    const isSame = key === shownKeyRef.current;
    shownKeyRef.current = key;
    if (!shown || next == null || isLoading(next)) setSelectedIndex(null);
    // New results for the same text keep the selection.
    else if (isSame) setSelectedIndex((current) => (current == null ? null : Math.min(current, resultCount(next) - 1)));
    else if (focusMode(next) !== FocusMode.AUTO_WHEN_FILTERED || next.text.length !== 0) setSelectedIndex(0);
    else setSelectedIndex(null);
  }, [runQuery]);

  // Query again as the text or the picked command changes (the client also waits for the next tick).
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (dismissedRef.current?.text === textValue && dismissedRef.current.version === storeVersion) return;
      dismissedRef.current = null;
      update();
    }, 0);
    return () => clearTimeout(timeout);
  }, [textValue, storeVersion, update]);

  // The list navigator follows the selection (and each new query) so the selected row is the one that can be tabbed
  // to.
  const queryKey = query == null ? null : getQueryKey(query);
  useEffect(() => {
    const node = scrollerRef.current?.getScrollerNode();
    if (node != null) node.scrollTop = 0;
  }, [queryKey, visible]);
  useEffect(() => {
    if (visible) setFocus(selectedIndex != null ? `${selectedIndex}` : null);
    if (selectedIndex != null)
      scrollerRef.current
        ?.getScrollerNode()
        ?.querySelector<HTMLElement>(`#${rowId(selectedIndex)}`)
        ?.scrollIntoView({ block: 'nearest' });
  }, [queryKey, selectedIndex, setFocus, visible]);

  // Like the client, the list renders once it knows where it goes: the commit after it becomes visible.
  const [positioned, setPositioned] = useState(false);
  const usesLayer = type.autocomplete?.alwaysUseLayer ?? false;
  const caretRect = useCaretRect(usesLayer && visible && query != null ? query.text.length : null, editorHeight);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the second commit is the point: rows mount after it.
  useEffect(() => setPositioned(visible && query != null), [query, visible]);

  const select = useCallback(
    (index: number, isInsert = false) => {
      const editor = editorRef.current;
      if (query == null || editor == null) return false;
      switch (query.type) {
        case 'MENTIONS': {
          const { users, globals, roles } = query;
          if (index < users.length) editor.insertAutocomplete(`@${getUserTag(users[index])}`, `<@${users[index].id}>`);
          else if (index < users.length + globals.length) {
            const text = globals[index - users.length].text;
            editor.insertAutocomplete(text, text);
          } else {
            const role = roles[index - users.length - globals.length];
            if (role == null) return false;
            editor.insertAutocomplete(`@${role.name}`, `<@&${role.id}>`);
          }
          break;
        }
        case 'CHANNELS': {
          const channel = query.channels[index];
          if (channel == null) return false;
          editor.insertAutocomplete(formatChannelMention(channel), `<#${channel.id}>`);
          break;
        }
        case 'EMOJIS': {
          const emoji = query.emojis[index];
          if (emoji == null) return false;
          editor.insertAutocomplete(
            `:${emoji.name}:`,
            emoji.kind === 'custom' ? `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>` : null,
          );
          break;
        }
        case 'REACTIONS': {
          const emoji = query.emojis[index];
          if (emoji == null) return false;
          onSendMessage(`+:${emoji.name}:`);
          break;
        }
        case 'COMMANDS': {
          const entry = query.entries[index];
          if (entry == null) return false;
          // Nothing is sent while it loads.
          if (entry.command.inputType === ApplicationCommandInputType.PLACEHOLDER) return true;
          store?.setActiveCommand({ command: entry.command, section: entry.section ?? null });
          break;
        }
        case 'COMMAND_OPTIONS': {
          const option = [...query.required, ...query.optional][index];
          if (option == null) return false;
          const text = `${option.displayName}:`;
          editor.insertAutocomplete(text, text);
          break;
        }
        case 'FINDS': {
          if (query.finds?.items[index] == null) return false;
          query.finds.onPick(index, isInsert);
          break;
        }
        case 'CHOICES': {
          const choice = query.choices[index];
          if (choice == null) return false;
          editor.insertAutocomplete(choice.displayName, choice.displayName);
          break;
        }
      }
      // The list stays until the changed text queries again (it may go straight to the next suggestions).
      return true;
    },
    [editorRef, onSendMessage, query, store],
  );

  const handleHover = useCallback(() => {
    setFocus(null);
    setSelectedIndex(null);
  }, [setFocus]);

  useImperativeHandle(
    ref,
    () => ({
      onTabOrEnter: (isEnter) => {
        if (!visible || query == null) return false;
        if (selectedIndex == null) {
          if (!isEnter && focusMode(query) !== FocusMode.AUTO) {
            setSelectedIndex(0);
            return true;
          }
          return false;
        }
        return select(selectedIndex, !isEnter);
      },
      onSpace: () => false,
      onMoveSelection: (delta) => {
        if (!visible || query == null) return false;
        const count = resultCount(query);
        if (count === 0) return true;
        const next = selectedIndex == null ? (delta > 0 ? 0 : -1) : selectedIndex + delta;
        const node = scrollerRef.current?.getScrollerNode();
        // Around the end, the title and the space below the rows come into view too.
        if (node != null && (next < 0 || next >= count)) node.scrollTop = next < 0 ? node.scrollHeight : 0;
        setSelectedIndex((next + count) % count);
        return true;
      },
      onMaybeShowAutocomplete: () => {
        dismissedRef.current = null;
        update();
      },
      onHideAutocomplete: () => {
        shownKeyRef.current = null;
        if (visible) dismissedRef.current = { text: textValue, version: storeVersion };
        setVisible(false);
        return visible;
      },
    }),
    [query, select, selectedIndex, storeVersion, textValue, update, visible],
  );

  useEffect(() => {
    onPopupChange?.(visible ? { id, activeDescendant: rowId(selectedIndex) } : { id: null, activeDescendant: null });
  }, [id, onPopupChange, selectedIndex, visible]);

  const i18n = useAutocompleteI18n();
  const rows = useMemo(() => {
    if (query == null) return null;
    const rowProps = (index: number) => ({
      index,
      selected: selectedIndex === index,
      onClick: (clicked: number) => select(clicked),
      onHover: handleHover,
    });
    switch (query.type) {
      case 'FINDS':
        return query.finds == null ? (
          <Spinner className={findsStyles.spinner} type={Spinner.Type.SPINNING_CIRCLE} />
        ) : (
          <Fragment key="finds">
            <Title title={query.finds.title} />
            {query.finds.layout === 'pictures' ? (
              <PictureFinds>
                {query.finds.items.map((item, i) => (
                  <AutocompleteRow key={item.key} className={findsStyles.picture} isHorizontal {...rowProps(i)}>
                    {(hovered) => item.render(hovered || selectedIndex === i)}
                  </AutocompleteRow>
                ))}
              </PictureFinds>
            ) : (
              query.finds.items.map((item, i) => (
                <Row key={item.key} small {...rowProps(i)}>
                  {(hovered) => (
                    <RowContent>
                      <RowIcon>{item.render(hovered || selectedIndex === i)}</RowIcon>
                      <RowPrimary>
                        <RowHeading>{item.name}</RowHeading>
                        {item.note != null && <RowSecondary>{item.note}</RowSecondary>}
                      </RowPrimary>
                      {item.group != null && <RowSecondary>{item.group}</RowSecondary>}
                    </RowContent>
                  )}
                </Row>
              ))
            )}
          </Fragment>
        );
      case 'MENTIONS': {
        const { users, globals, roles, text, usersDenied, hideDescription } = query;
        if (users.length + globals.length + roles.length === 0) return null;
        let heading = title(text, '@', i18n.MEMBERS_MATCHING, i18n.MEMBERS);
        if (users.length === 0 && globals.length > 0) heading = title(text, '@', i18n.OPTIONS_MATCHING, i18n.OPTIONS);
        else if (usersDenied || (users.length === 0 && roles.length > 0))
          heading = title(text, '@', i18n.ROLES_MATCHING, i18n.ROLES);
        return (
          <Fragment key="mentions">
            <Title title={heading} />
            {users.map((user, i) => (
              <Row key={user.id} {...rowProps(i)}>
                <RowContent>
                  <RowIcon>
                    <Avatar
                      size={AvatarSizes.SIZE_24}
                      src={resolvers.getAvatarURL?.(user, 24) ?? getDefaultAvatarURL(user, 24)}
                      aria-hidden
                      status={resolvers.getUserStatus?.(user.id) ?? 'offline'}
                    />
                  </RowIcon>
                  <RowPrimary>
                    <RowHeading>
                      {resolvers.resolveMember?.(user.id)?.nick ?? user.global_name ?? user.username}
                    </RowHeading>
                  </RowPrimary>
                  <RowSecondary>{user.username}</RowSecondary>
                </RowContent>
              </Row>
            ))}
            {globals.length > 0 && users.length > 0 ? <Divider /> : null}
            {globals.map((global, i) => (
              <Row key={global.text} {...rowProps(users.length + i)}>
                <GenericRowContent text={global.text} description={hideDescription ? null : i18n[global.description]} />
              </Row>
            ))}
            {roles.length > 0 && (users.length > 0 || globals.length > 0) ? <Divider /> : null}
            {roles.map((role, i) => (
              <Row key={role.id} {...rowProps(users.length + globals.length + i)}>
                <RowContent>
                  <RowPrimary>
                    <RowHeading>
                      <span style={role.color ? { color: `#${role.color.toString(16).padStart(6, '0')}` } : undefined}>
                        @{role.name}
                      </span>
                    </RowHeading>
                  </RowPrimary>
                  {hideDescription ? null : <RowSecondary>{i18n.MENTION_USERS_WITH_ROLE}</RowSecondary>}
                </RowContent>
              </Row>
            ))}
          </Fragment>
        );
      }
      case 'CHANNELS':
        if (query.channels.length === 0) return null;
        return (
          <Fragment key="channels">
            <Title
              title={
                query.forCommandOption
                  ? title(query.text, '#', i18n.CHANNELS_MATCHING, i18n.CHANNELS)
                  : title(query.text, '#', i18n.TEXT_CHANNELS_MATCHING, i18n.TEXT_CHANNELS)
              }
            />
            {query.channels.map((channel, i) => {
              const Icon = resolvers.getChannelIcon?.(channel) ?? CHANNEL_ICONS[channel.type] ?? ChatIcon;
              const category = channel.parent_id != null ? resolvers.resolveChannel?.(channel.parent_id) : null;
              return (
                <Row key={channel.id} {...rowProps(i)}>
                  <RowContent>
                    <RowIcon>
                      <Icon className={rowStyles.icon} />
                    </RowIcon>
                    <RowPrimary>
                      <RowHeading>{channel.name}</RowHeading>
                    </RowPrimary>
                    {category != null ? <RowSecondary>{category.name}</RowSecondary> : null}
                  </RowContent>
                </Row>
              );
            })}
          </Fragment>
        );
      case 'EMOJIS':
      case 'REACTIONS':
        if (query.emojis.length === 0) return null;
        return (
          <Fragment key="emoji">
            <Title
              title={
                query.type === 'REACTIONS'
                  ? title(query.text, '+:', i18n.REACTIONS_MATCHING, i18n.EMOJI)
                  : title(query.text, ':', i18n.EMOJI_MATCHING, i18n.EMOJI)
              }
            />
            {query.emojis.map((emoji, i) => {
              const url =
                emoji.kind === 'custom'
                  ? resolvers.getEmojiURL?.({ id: emoji.id, name: emoji.name, animated: emoji.animated, size: 48 })
                  : resolvers.getEmojiURL?.({ name: emoji.surrogates, size: 48 });
              const sprite =
                url == null && emoji.kind === 'unicode' ? resolvers.getEmojiSprite?.({ name: emoji.surrogates }) : null;
              return (
                <Row key={i} {...rowProps(i)} small>
                  <RowContent>
                    <RowIcon>
                      {url != null ? (
                        <img alt="" className={rowStyles.emojiImage} src={url} />
                      ) : sprite != null ? (
                        <EmojiSpriteImage alt="" className={rowStyles.emojiImage} sprite={sprite} />
                      ) : (
                        <span className={rowStyles.emojiRaw}>{emoji.kind === 'unicode' ? emoji.surrogates : null}</span>
                      )}
                    </RowIcon>
                    <RowPrimary>
                      <RowHeading>:{emoji.name}:</RowHeading>
                    </RowPrimary>
                    {emoji.kind === 'custom' && emoji.guildName != null ? (
                      <RowSecondary>{emoji.guildName}</RowSecondary>
                    ) : null}
                  </RowContent>
                </Row>
              );
            })}
          </Fragment>
        );
      case 'COMMANDS': {
        if (query.entries.length === 0) return null;
        const { text } = parseCommandQuery(query.text);
        return (
          <Fragment key="commands">
            <Title title={title(text, '/', i18n.COMMANDS_MATCHING, i18n.COMMANDS)} />
            {query.entries.map(({ command, section }, i) => {
              const placeholder = command.inputType === ApplicationCommandInputType.PLACEHOLDER;
              return (
                <Row key={command.id} {...rowProps(i)} selectable={!placeholder}>
                  {(hovered) =>
                    placeholder ? (
                      <ApplicationCommandItemPlaceholder />
                    ) : (
                      <ApplicationCommandItem
                        command={command}
                        section={section}
                        showImage
                        showOptions={hovered || selectedIndex === i}
                      />
                    )
                  }
                </Row>
              );
            })}
          </Fragment>
        );
      }
      case 'COMMAND_OPTIONS': {
        const { required, optional, text } = query;
        return (
          <>
            {required.length > 0 ? (
              <Fragment key="required-options">
                <Title title={title(text, '', i18n.REQUIRED_OPTIONS_MATCHING, i18n.REQUIRED_OPTIONS)} />
                {required.map((option, i) => (
                  <Row key={i} {...rowProps(i)}>
                    <GenericRowContent text={option.displayName} description={option.displayDescription} />
                  </Row>
                ))}
              </Fragment>
            ) : null}
            {optional.length > 0 ? (
              <Fragment key="optional-options">
                <Title
                  title={title(
                    text,
                    '',
                    i18n.OPTIONS_MATCHING,
                    required.length > 0 ? i18n.OTHER_OPTIONS : i18n.OPTIONS,
                  )}
                />
                {optional.map((option, i) => (
                  <Row key={i} {...rowProps(required.length + i)}>
                    <GenericRowContent text={option.displayName} description={option.displayDescription} />
                  </Row>
                ))}
              </Fragment>
            ) : null}
          </>
        );
      }
      case 'CHOICES': {
        const { choices, isLoading: loading, isError, text } = query;
        if (isError)
          return (
            <EmptyResults
              message={i18n.APPLICATION_COMMAND_AUTOCOMPLETE_FAILED}
              className={noResultsStyles.noAutocompleteResults}
            />
          );
        if (choices.length === 0 && !loading)
          return (
            <EmptyResults
              message={i18n.APPLICATION_COMMAND_AUTOCOMPLETE_NO_OPTIONS}
              className={noResultsStyles.noAutocompleteResults}
            />
          );
        return (
          <Fragment key="choice">
            <Title title={title(text, '', i18n.OPTIONS_MATCHING, i18n.OPTIONS)} />
            {loading
              ? Array.from({ length: LOADING_CHOICES }, (_, i) => <LoadingRow key={i} />)
              : choices.map((choice, i) => (
                  <Row key={i} {...rowProps(i)}>
                    <GenericRowContent text={choice.displayName} />
                  </Row>
                ))}
          </Fragment>
        );
      }
    }
  }, [handleHover, i18n, query, resolvers, select, selectedIndex]);

  if (!visible || !positioned || query == null || rows == null) return null;
  // Attached to the input, the list takes what's left of the window above it (at most 490px).
  const inputHeight = Math.min(
    0.5 * view.innerHeight,
    // eslint-disable-next-line react-hooks/refs -- measured as it renders, like the client; the list re-renders as the input grows.
    Math.max(editorHeight, editorScrollerRef?.current?.clientHeight ?? 0),
  );
  const maxListHeight = caretRect == null ? MAX_HEIGHT : type.autocomplete?.small ? SMALL_LAYER_HEIGHT : LAYER_HEIGHT;
  const maxHeight = Math.min(view.innerHeight - 120 - inputHeight - barsHeight, maxListHeight);

  const list = (
    <AutocompleteIdContext.Provider value={{ id }}>
      <div
        data-autocomplete=""
        className={clsx(
          rowStyles.autocomplete,
          styles.autocomplete,
          caretRect == null ? styles.autocompleteAttached : styles.autocompletePopout,
        )}
        onMouseDown={(event) => event.preventDefault()}
      >
        <div className={clsx(rowStyles.autocompleteInner, styles.autocompleteInner)}>
          <ListNavigatorProvider navigator={navigator}>
            <ListNavigatorContainer>
              {({ ref: _ref, role: _role, ...containerProps }) => (
                <AdvancedScrollerThin
                  ref={scrollerRef}
                  id={id}
                  role="listbox"
                  orientation="vertical"
                  overflow="auto"
                  {...(containerProps as object)}
                  className={styles.scroller}
                  style={{ maxHeight }}
                  aria-labelledby={titleId(id)}
                >
                  {rows}
                </AdvancedScrollerThin>
              )}
            </ListNavigatorContainer>
          </ListNavigatorProvider>
        </div>
      </div>
    </AutocompleteIdContext.Provider>
  );

  if (caretRect == null) return list;

  return (
    <AppReferencePositionLayer
      targetRef={targetRef}
      overrideTargetRect={caretRect}
      positionKey={`${caretRect.left}:${caretRect.top}`}
      position="top"
      align="left"
      spacing={8}
      autoInvert
      nudgeAlignIntoViewport
    >
      {() => list}
    </AppReferencePositionLayer>
  );
};

Autocomplete.displayName = 'Autocomplete';
