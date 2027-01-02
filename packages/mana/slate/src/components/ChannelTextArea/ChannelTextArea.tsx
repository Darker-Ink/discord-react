import {
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import clsx from 'clsx';
import type { Descendant } from 'slate';
import { FocusRing, useResizeObserver } from '@discord-mana/components';
import type { MarkdownRules } from '@discord-mana/markdown/internal';
import {
  ChatInputLayouts,
  ChatInputToolbarTypes,
  ChatInputTypes,
  type ChatInputType,
  type ChatInputTypeName,
} from '../../chatInputTypes';
import {
  EmojiIntention,
  EmojiPicker,
  MessageResolversContext,
  useMessageResolvers,
  type EmojiPickerProps,
} from '@discord-mana/messages';
import { EditorResolversContext, type EditorContextValue, type EditorResolvers } from '../../core/context';
import {
  ApplicationCommandOptionType,
  BUILT_IN_SECTION,
  buildApplicationCommands,
  buildApplicationCommandSection,
  toInteractionOptions,
  type APIApplicationCommand,
  type APIApplicationCommandApplication,
  type APIApplicationCommandInteractionDataOption,
  type ApplicationCommand,
  type ApplicationCommandSection,
  type CommandOptionValues,
  type CommandUseScore,
} from '../../core/applicationCommands';
import { createMentionResolver } from '../../core/plugins/withApplicationCommands';
import { createApplicationCommandStore } from '../../core/applicationCommandStore';
import {
  ApplicationCommandDiscovery,
  type ApplicationCommandDiscoveryHandle,
} from '../ApplicationCommands/ApplicationCommandDiscovery';
import { ApplicationCommandBar, ApplicationCommandIcon } from '../ApplicationCommands/ApplicationCommandBar';
import { toRichValue, toTextValue } from '../../core/serialize';
import type { CodeHighlightSpan, RichValue } from '../../core/types';
import { Autocomplete, type AutocompleteHandle } from '../Autocomplete/Autocomplete';
import { ChannelEditor, type ChannelEditorHandle } from './ChannelEditor';
import { useChatInputI18n } from '../../i18n/chatInputI18n';
import { useCommandsI18n } from '../../i18n/commandsI18n';
import {
  AttachButton,
  ChannelTextAreaButtons,
  type ChannelTextAreaButtonsProps,
  type ExpressionPickerHandle,
  type RenderPicker,
} from './ChannelTextAreaButtons';
import { ChannelAttachmentArea } from './ChannelAttachmentArea';
import { StaticToolbar } from './StaticToolbar';
import { CharacterCount, getCharacterCountVisibility, NON_PREMIUM_MAX_MESSAGE_LENGTH } from './CharacterCount';
import styles from './ChannelTextArea.module.css';
import './chatInputVariables.css';

export interface ChannelTextAreaHandle extends ChannelEditorHandle {
  /** Picks a command in place of what's written, and focuses it. Its options can have values already. */
  setCommand: (
    command: ApplicationCommand,
    section: ApplicationCommandSection | null,
    initialValues?: Record<string, { value: string | number | boolean }>,
  ) => void;
}

/** What `onSubmit` may return: `false` (or `{ shouldClear: false }`) keeps the text in the input. */
export type SubmitResult = void | boolean | { shouldClear?: boolean; shouldRefocus?: boolean };

/** A file attached to one of the command's attachment options. */
export interface SubmitCommandAttachment {
  /** What the option's value refers to: the attachment's position in `attachments`. */
  id: number;
  /** The attachment option the file was picked for. */
  optionName: string;
  file: File;
  filename: string;
  /** What `uploadOptionFile` gave back for it. */
  uploadId?: string;
}

/** The slash command being sent, with what was typed into its options. */
export interface SubmitCommand {
  /** The command as the client keeps it (a subcommand is its own command; `rootCommand` is the API command). */
  command: ApplicationCommand;
  /** The application's section the command was picked from. */
  section: ApplicationCommandSection | null;
  /** Each option's value as typed: its text and the mentions and emoji in it. */
  commandOptionValues: CommandOptionValues;
  /**
   * The values in the API's interaction shape, nested under the subcommand. An attachment option's `value` is the
   * `id` of its file in `attachments`, the way an interaction's option points into `resolved.attachments`.
   */
  options: APIApplicationCommandInteractionDataOption[];
  /** The files picked for the command's attachment options, in the order of its options. */
  attachments: SubmitCommandAttachment[];
}

/** Narrower than this, the GIF and sticker buttons are left out. */
const ALL_BUTTONS_MIN_WIDTH = 450;

/** The picker's width that large emojis need. */
const LARGE_EMOJI_MIN_WIDTH = 538;

export type ShownButtons = Pick<
  ChannelTextAreaButtonsProps,
  'showGiftButton' | 'showGifButton' | 'showStickerButton' | 'showEmojiButton' | 'showAppLauncher'
>;

export interface ChannelTextAreaProps {
  ref?: Ref<ChannelTextAreaHandle>;
  /** The text, in message format (`<@id>`, `<:name:id>`…). Controlled when given. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, richValue: Descendant[]) => void;
  /**
   * Enter (without Shift). The input clears afterwards when its type clears on submit. A slash command comes with
   * its options as `command`.
   */
  onSubmit?: (value: string, command: SubmitCommand | null) => SubmitResult | Promise<SubmitResult>;
  /** A command isn't filled in right. The input already shows what's wrong. */
  onSubmitFailure?: () => void;
  /** Which of the client's inputs this is (`NORMAL` is the chat bar, `EDIT` the edit-message input…). */
  type?: ChatInputType | ChatInputTypeName;
  guildId?: string | null;
  channelId?: string | null;
  /** Users, roles, channels and emoji for pills and autocomplete. */
  resolvers?: EditorResolvers;
  /**
   * Slash commands for the `/` picker (the chat bar's type has commands). Left out, `resolvers.getApplicationCommands`
   * provides them; `null` means none.
   */
  applicationCommands?: APIApplicationCommand[] | null;
  /** The applications the commands belong to; left out, `resolvers.getApplications` provides them. */
  applications?: APIApplicationCommandApplication[] | null;
  /** The client's own commands, after the ones of apps. */
  builtInCommands?: ApplicationCommand[];
  /** What the user picks the most comes first. Keep the function. */
  getCommandUseScore?: CommandUseScore;
  /** Takes away a picked command of an app, for a reply. */
  canOnlyUseTextCommands?: boolean;
  /** Commands are still loading: the picker shows placeholder rows. */
  applicationCommandsLoading?: boolean;
  /**
   * The emoji picker the emoji button opens (the client's emoji store has its servers, frequently used emoji and
   * skin tone). Picked emoji go in at the caret.
   */
  emojiPickerProps?: Pick<
    EmojiPickerProps,
    | 'guilds'
    | 'frequentlyUsedEmojis'
    | 'diversitySurrogate'
    | 'defaultDiversitySurrogate'
    | 'onDiversitySurrogateChange'
  >;
  /** What the GIF button opens, and the picker's tab. Neither shows without it. */
  renderGifPicker?: RenderPicker;
  /** What the Apps button opens, over the input. */
  renderAppLauncher?: (props: { close: () => void }) => ReactNode;
  renderStickerPicker?: RenderPicker;
  /** Opens the picker from outside. */
  pickerRef?: Ref<ExpressionPickerHandle>;
  /** How wide the user made the picker, in pixels. */
  pickerWidth?: number;
  onPickerWidthChange?: (width: number) => void;
  /** Markdown rules used for styling and pills; defaults to the chat's. */
  rules?: MarkdownRules;
  highlightCode?: (code: string, lang: string) => CodeHighlightSpan[][] | null;
  placeholder?: string;
  /** Shown while it's disabled, in place of the text about missing permissions. */
  disabledPlaceholder?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Keeps showing the text when disabled (otherwise a disabled input is empty with a permission notice). */
  showValueWhenDisabled?: boolean;
  /** Live markdown styling (the client's "Preview emojis, mentions and markdown syntax as you type"). */
  previewMarkdown?: boolean;
  spellcheckEnabled?: boolean;
  maxCharacterCount?: number;
  showRemainingCharsAfterCount?: number;
  canUseIncreasedMessageLength?: boolean;
  allowNewLines?: boolean;
  highlighted?: boolean;
  error?: ReactNode;
  required?: boolean;
  id?: string;
  className?: string;
  innerClassName?: string;
  editorClassName?: string;
  characterCountClassName?: string;
  disableThemedBackground?: boolean;
  /** The "+" button; defaults to one when the type allows attachments. Return null to leave it out. */
  renderAttachButton?: (className: string) => ReactNode;
  /** What replaces the "+" button while a command is picked; defaults to its application's icon. */
  renderApplicationCommandIcon?: (
    command: ApplicationCommand,
    section: ApplicationCommandSection | null,
    className: string,
  ) => ReactNode;
  /** The buttons on the right; defaults to the type's gift, GIF, sticker and emoji buttons. */
  renderButtons?: () => ReactNode;
  /** The ones to leave out, when `renderButtons` doesn't make them. */
  shownButtons?: ShownButtons;
  /** Return true when the paste was handled (e.g. files); the editor ignores it then. */
  onPaste?: (event: ClipboardEvent<HTMLDivElement>) => boolean;
  onFocus?: (event: FocusEvent<HTMLDivElement>) => void;
  onBlur?: (event: FocusEvent<HTMLDivElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  onResize?: (height: number) => void;
  /** A bar attached to the top of the chat bar, like the one of a reply. */
  attachedBar?: ReactNode;
  /** Above `attachedBar`, like what new members are asked to do in the channel. */
  floatingBar?: ReactNode;
  /** The files to send, above the text (`MessageUploads`). */
  attachments?: ReactNode;
  /** Rendered at the end of the chat bar. */
  children?: ReactNode;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
}

const neverUsed: CommandUseScore = () => 0;

const resolveType = (type: ChatInputType | ChatInputTypeName | undefined): ChatInputType =>
  type == null ? ChatInputTypes.NORMAL : typeof type === 'string' ? ChatInputTypes[type] : type;

/**
 * The client's chat input (`ChannelTextAreaContainer`): the rich editor in the chat bar with its buttons,
 * character count and autocomplete. Every rich text area of the client is this component with a chat input type.
 */
export const ChannelTextArea = ({
  ref,
  value,
  defaultValue = '',
  onChange,
  onSubmit,
  onSubmitFailure,
  type: typeProp,
  guildId = null,
  channelId = null,
  resolvers,
  applicationCommands: applicationCommandsProp,
  applications: applicationsProp,
  builtInCommands,
  getCommandUseScore = neverUsed,
  canOnlyUseTextCommands = false,
  applicationCommandsLoading = false,
  emojiPickerProps,
  renderGifPicker,
  renderAppLauncher,
  renderStickerPicker,
  pickerRef,
  pickerWidth,
  onPickerWidthChange,
  rules,
  highlightCode,
  placeholder,
  disabledPlaceholder,
  accessibilityLabel,
  disabled = false,
  showValueWhenDisabled = false,
  previewMarkdown = true,
  spellcheckEnabled = true,
  maxCharacterCount = NON_PREMIUM_MAX_MESSAGE_LENGTH,
  showRemainingCharsAfterCount,
  canUseIncreasedMessageLength = false,
  allowNewLines = true,
  highlighted = false,
  error,
  required,
  id,
  className,
  innerClassName,
  editorClassName,
  characterCountClassName,
  disableThemedBackground = false,
  renderAttachButton,
  renderApplicationCommandIcon,
  renderButtons,
  shownButtons,
  onPaste,
  onFocus,
  onBlur,
  onKeyDown,
  onResize,
  attachedBar,
  floatingBar,
  attachments,
  children,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
}: ChannelTextAreaProps) => {
  const text = useChatInputI18n();
  const type = resolveType(typeProp);
  const editorRef = useRef<ChannelEditorHandle>(null);
  const autocompleteRef = useRef<AutocompleteHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pickerAnchorRef = useRef<HTMLDivElement>(null);
  const appLauncherAnchorRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [showAllButtons, setShowAllButtons] = useState(true);

  const updateButtons = useCallback(({ borderBoxSize }: ResizeObserverEntry) => {
    setShowAllButtons(borderBoxSize[0].inlineSize > ALL_BUTTONS_MIN_WIDTH);
  }, []);

  useResizeObserver(containerRef, updateButtons, [], { fireOnMount: true });

  // Like `Message`, the given resolvers add to the ones of the surrounding tree (e.g. emoji artwork for the app).
  const parentResolvers = useMessageResolvers();
  const mergedResolvers = useMemo<EditorResolvers>(
    () => (resolvers != null ? { ...parentResolvers, ...resolvers } : parentResolvers),
    [parentResolvers, resolvers],
  );
  // Like the client's command index: every command (subcommands as their own) and a section per application.
  const commandStore = useState(createApplicationCommandStore)[0];
  const { LOCALE } = useCommandsI18n();

  useImperativeHandle(
    ref,
    () => ({
      ...editorRef.current!,

      setCommand: (command, section, initialValues) => {
        // It selects the first option, and a later focus would move that.
        editorRef.current?.focus();
        // Takes the one that's there out of the text.
        commandStore.setActiveCommand({ command: null });
        commandStore.setActiveCommand({ command, section, initialValues });
      },
    }),
    [commandStore],
  );

  const { getApplicationCommands, getApplications } = mergedResolvers;
  const apiCommands = useMemo(
    () => (applicationCommandsProp !== undefined ? applicationCommandsProp : getApplicationCommands?.()),
    [applicationCommandsProp, getApplicationCommands],
  );
  const apiApplications = useMemo(
    () => (applicationsProp !== undefined ? applicationsProp : getApplications?.()),
    [applicationsProp, getApplications],
  );
  const commandsEnabled = type.commands?.enabled === true;
  const applicationCommands = useMemo(
    () =>
      commandsEnabled
        ? {
            store: commandStore,
            commands: [...buildApplicationCommands(apiCommands ?? []), ...(builtInCommands ?? [])],
            sections: [
              ...(apiApplications ?? []).map(buildApplicationCommandSection),
              ...(builtInCommands?.length ? [BUILT_IN_SECTION] : []),
            ],
            loading: applicationCommandsLoading,
            getUseScore: getCommandUseScore,
            locale: LOCALE,
            canOnlyUseText: canOnlyUseTextCommands,
          }
        : null,
    [
      LOCALE,
      apiApplications,
      apiCommands,
      applicationCommandsLoading,
      builtInCommands,
      canOnlyUseTextCommands,
      commandStore,
      commandsEnabled,
      getCommandUseScore,
    ],
  );
  const context = useMemo<EditorContextValue>(
    () => ({
      guildId,
      channelId,
      resolvers: mergedResolvers,
      rules,
      highlightCode,
      applicationCommands,
    }),
    [guildId, channelId, mergedResolvers, rules, highlightCode, applicationCommands],
  );
  useSyncExternalStore(commandStore.subscribe, commandStore.getVersion);
  const activeCommand = commandsEnabled ? commandStore.getActiveCommand() : null;
  const activeCommandSection = commandsEnabled ? commandStore.getActiveCommandSection() : null;
  const discoveryRef = useRef<ApplicationCommandDiscoveryHandle>(null);
  const [focused, setFocused] = useState(false);

  // Text and rich value travel together like the client's draft; a new `value` from the parent becomes lines
  // (the editor turns its mentions into pills).
  const [state, setState] = useState(() => {
    const text = value ?? defaultValue;
    return { textValue: text, richValue: toRichValue(text) as Descendant[] };
  });
  let current = state;
  if (value != null && value !== state.textValue) {
    current = { textValue: value, richValue: toRichValue(value) };
    setState(current);
  }
  const { textValue, richValue } = current;
  const [submitting, setSubmitting] = useState(false);
  const [editorHeight, setEditorHeight] = useState(0);
  const [popup, setPopup] = useState<{ id: string | null; activeDescendant: string | null }>({
    id: null,
    activeDescendant: null,
  });
  const emptyRichValue = useMemo(() => toRichValue(''), []);

  const handleChange = useCallback(
    (text: string, rich: Descendant[]) => {
      setState({ textValue: text, richValue: rich });
      onChange?.(text, rich);
    },
    [onChange],
  );

  const clear = useCallback(() => handleChange('', toRichValue('')), [handleChange]);

  const handleSubmit = useCallback(
    async (text: string, command?: ApplicationCommand | null, values?: CommandOptionValues) => {
      if (submitting || onSubmit == null) return;
      if (text.trim() === '' && !type.submit?.allowEmptyMessage) return;
      setSubmitting(true);
      try {
        let submitCommand: SubmitCommand | null = null;
        if (command != null) {
          const attachments: SubmitCommandAttachment[] = [];
          const uploadIds = commandStore.takeStartedUploads();
          for (const option of command.options ?? []) {
            const upload =
              option.type === ApplicationCommandOptionType.ATTACHMENT && values != null && option.name in values
                ? commandStore.getUpload(option.name)
                : undefined;
            if (upload != null)
              attachments.push({
                id: attachments.length,
                optionName: option.name,
                file: upload.file,
                filename: upload.filename,
                uploadId: uploadIds.get(option.name),
              });
          }
          submitCommand = {
            command,
            section: commandStore.getActiveCommandSection(),
            commandOptionValues: values ?? {},
            options: toInteractionOptions(command, values ?? {}, {
              getAutocompleteChoices: commandStore.getLatestAutocompleteChoices,
              attachmentIds: Object.fromEntries(attachments.map(({ optionName, id }) => [optionName, id])),
              resolveMention: createMentionResolver(mergedResolvers),
              guildId,
              locale: LOCALE,
            }),
            attachments,
          };
        }
        const result = await onSubmit(text, submitCommand);
        const shouldClear = result !== false && (typeof result !== 'object' || result.shouldClear !== false);
        if (shouldClear && type.submit?.clearOnSubmit) clear();
        if (typeof result === 'object' && result.shouldRefocus) editorRef.current?.focus();
      } finally {
        setSubmitting(false);
      }
    },
    [LOCALE, clear, commandStore, guildId, mergedResolvers, onSubmit, submitting, type.submit],
  );

  const handleResize = useCallback(
    (height: number) => {
      setEditorHeight(height ?? 0);
      onResize?.(height);
    },
    [onResize],
  );

  const inline = type.layout === ChatInputLayouts.INLINE;
  const flush = type.layout === ChatInputLayouts.FLUSH;
  // Sending only grays the bar out (types with `useDisabledStylesOnSubmit`); the editor stays editable.
  const showDisabledStyles = disabled || (submitting && type.submit?.useDisabledStylesOnSubmit === true);
  const isEdit = type === ChatInputTypes.EDIT;
  const isThreadCreation = type.analyticsName === ChatInputTypes.THREAD_CREATION.analyticsName;
  const attachButton =
    activeCommand != null ? (
      renderApplicationCommandIcon != null ? (
        renderApplicationCommandIcon(activeCommand, activeCommandSection, styles.attachButton)
      ) : (
        <ApplicationCommandIcon
          className={styles.attachButton}
          command={activeCommand}
          section={activeCommandSection}
        />
      )
    ) : !type.attachments ? null : renderAttachButton != null ? (
      renderAttachButton(styles.attachButton)
    ) : (
      <AttachButton className={styles.attachButton} disabled={disabled} />
    );
  const { isVisible, showsUpsell } = getCharacterCountVisibility({
    type,
    textValue,
    maxCharacterCount,
    showRemainingCharsAfterCount,
    canUseIncreasedMessageLength,
  });
  const showCharacterCount = !disabled && type.showCharacterCount === true && activeCommand == null;
  // The client always has its built-in commands to show; without them an input with no commands shows no picker.
  const showDiscovery =
    applicationCommands != null &&
    (applicationCommands.commands.length > 0 || applicationCommands.loading) &&
    focused &&
    textValue === '/';
  const commandBar =
    activeCommand != null ? (
      <ApplicationCommandBar
        activeCommand={activeCommand}
        activeOption={commandStore.getActiveOption()}
        optionStates={commandStore.getOptionStates()}
        onClose={() => commandStore.setActiveCommand({ command: null })}
      />
    ) : null;
  const hasStackedBars = (commandBar != null || attachedBar != null) && !inline && !flush;
  const { NORMAL } = ChatInputTypes;
  const hasFloatingBar = !(inline || flush || guildId == null || type.analyticsName !== NORMAL.analyticsName);
  const insertEmoji: EmojiPickerProps['onSelectEmoji'] = ({ emoji, willClose }) =>
    editorRef.current?.insertEmoji({
      // With Shift held the picker stays, and the next emoji goes right beside this one.
      addSpace: willClose,
      emoji:
        emoji.id != null
          ? { id: emoji.id, name: emoji.name, animated: emoji.animated }
          : { name: emoji.names?.[0] ?? emoji.name, surrogates: emoji.name },
    });
  const buttons =
    renderButtons != null ? (
      renderButtons()
    ) : (
      <ChannelTextAreaButtons
        {...shownButtons}
        type={type}
        disabled={disabled}
        isEmpty={textValue.trim().length === 0}
        showAllButtons={showAllButtons}
        onSubmit={() => editorRef.current?.submit()}
        pickerAnchorRef={pickerAnchorRef}
        onPicked={() => editorRef.current?.focus()}
        pickerRef={pickerRef}
        pickerWidth={pickerWidth}
        onPickerWidthChange={onPickerWidthChange}
        renderGifPicker={renderGifPicker}
        renderAppLauncher={renderAppLauncher}
        appLauncherAnchorRef={appLauncherAnchorRef}
        renderStickerPicker={renderStickerPicker}
        renderEmojiPicker={({ closePicker, width }) => (
          <EmojiPicker
            {...emojiPickerProps}
            hasTabWrapper
            persistSearch
            containerWidth={width}
            emojiSize={width < LARGE_EMOJI_MIN_WIDTH ? 40 : 48}
            pickerIntention={EmojiIntention.CHAT}
            guildId={guildId}
            // DMs have no server to add one to.
            showAddEmojiButton={guildId != null}
            closePopout={closePicker}
            onSelectEmoji={insertEmoji}
          />
        )}
      />
    );
  const placeholderText = disabled
    ? showValueWhenDisabled
      ? ''
      : (disabledPlaceholder ?? text.NO_SEND_MESSAGES_PERMISSION_PLACEHOLDER)
    : placeholder;

  return (
    <EditorResolversContext.Provider value={context}>
      <MessageResolversContext.Provider value={context.resolvers}>
        {type.toolbarType === ChatInputToolbarTypes.STATIC && !disabled && (
          <StaticToolbar
            type={type}
            getEditor={() => editorRef.current?.getSlateEditor() ?? null}
            renderEmojiPicker={(closePopout) => (
              <EmojiPicker
                {...emojiPickerProps}
                persistSearch
                pickerIntention={EmojiIntention[type.expressionPicker?.emojiIntention ?? 'COMMUNITY_CONTENT']}
                guildId={guildId}
                closePopout={closePopout}
                onSelectEmoji={insertEmoji}
              />
            )}
          />
        )}
        <div
          ref={containerRef}
          className={clsx(className, styles.channelTextArea, {
            [styles.charCountShowing]: isVisible && showCharacterCount,
            [styles.charCountUpsellShowing]: showsUpsell && showCharacterCount,
            [styles.channelTextAreaDisabled]: showDisabledStyles,
            [styles.highlighted]: highlighted,
            [styles.inlineContainer]: inline,
            [styles.flushContainer]: flush,
            [styles.error]: error != null,
          })}
        >
          <div ref={pickerAnchorRef} className={styles.pickerAnchor} />
          {hasFloatingBar ? <div className={styles.floatingBars}>{floatingBar}</div> : null}
          {hasStackedBars ? (
            <div className={styles.stackedBars}>
              {commandBar != null ? <div>{commandBar}</div> : null}
              {attachedBar != null ? <div>{attachedBar}</div> : null}
            </div>
          ) : null}
          <div
            ref={scrollerRef}
            className={clsx(innerClassName, styles.scrollableContainer, {
              [styles.themedBackground]: !disableThemedBackground,
              [styles.hasStackedBar]: hasStackedBars,
            })}
          >
            {activeCommand == null ? attachments : null}
            {commandsEnabled && !type.hideAttachmentArea ? <ChannelAttachmentArea store={commandStore} /> : null}
            <div
              className={clsx(styles.inner, {
                [styles.innerDisabled]: showDisabledStyles,
                [styles.sansAttachButton]: !isEdit && (attachButton != null || showDisabledStyles),
                [styles.sansAttachButtonCreateThread]: isThreadCreation,
                [styles.sansAttachButtonCreatePost]:
                  type === ChatInputTypes.CREATE_FORUM_POST || type === ChatInputTypes.FORWARD_MESSAGE_INPUT,
                [styles.sansAttachButtonUserProfileReply]: type === ChatInputTypes.USER_PROFILE_REPLY,
              })}
              onMouseDown={({ currentTarget, target }) => {
                // React sends the clicks in the picker here too.
                if (currentTarget.contains(target as Node)) editorRef.current?.focus();
              }}
            >
              {attachButton}
              <FocusRing ringTarget={containerRef} ringClassName={styles.focusRing}>
                <ChannelEditor
                  ref={editorRef}
                  value={disabled && !showValueWhenDisabled ? emptyRichValue : (richValue as RichValue)}
                  type={type}
                  context={context}
                  className={clsx(
                    {
                      [styles.textAreaThreadCreation]: isThreadCreation,
                      [styles.profileBioInput]: type === ChatInputTypes.PROFILE_BIO_INPUT,
                      [styles.overlayInlineReply]: type === ChatInputTypes.OVERLAY_INLINE_REPLY,
                    },
                    editorClassName,
                    styles.textArea,
                    styles.textAreaSlate,
                    { [styles.textAreaDisabled]: disabled },
                  )}
                  id={id}
                  placeholder={placeholderText ?? undefined}
                  required={required}
                  disabled={disabled}
                  previewMarkdown={previewMarkdown}
                  spellcheckEnabled={spellcheckEnabled}
                  disableAutoFocus={type.disableAutoFocus ?? false}
                  disableEnterToSubmit={type.submit?.disableEnterToSubmit ?? false}
                  allowNewLines={allowNewLines}
                  textAreaPaddingClassName={clsx({
                    [styles.textAreaForPostCreation]: type === ChatInputTypes.CREATE_FORUM_POST,
                    [styles.textAreaCustomGift]: type === ChatInputTypes.CUSTOM_GIFT,
                    [styles.textAreaForUserProfile]: type === ChatInputTypes.USER_PROFILE,
                    [styles.textAreaForOverlayInlineReply]: type === ChatInputTypes.OVERLAY_INLINE_REPLY,
                  })}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  onPaste={onPaste}
                  onResize={handleResize}
                  onSubmitFailure={() => {
                    editorRef.current?.focus();
                    onSubmitFailure?.();
                  }}
                  onFocus={(event) => {
                    setFocused(true);
                    onFocus?.(event);
                  }}
                  onBlur={(event) => {
                    setFocused(false);
                    onBlur?.(event);
                  }}
                  onKeyDown={onKeyDown}
                  onTab={() =>
                    (showDiscovery && discoveryRef.current?.onTabOrEnter(false)) ||
                    (autocompleteRef.current?.onTabOrEnter(false) ?? false)
                  }
                  onEnter={() =>
                    (showDiscovery && discoveryRef.current?.onTabOrEnter(true)) ||
                    (autocompleteRef.current?.onTabOrEnter(true) ?? false)
                  }
                  onSpace={() => autocompleteRef.current?.onSpace() ?? false}
                  moveSelection={(delta) =>
                    (showDiscovery && discoveryRef.current?.onMoveSelection(delta)) ||
                    (autocompleteRef.current?.onMoveSelection(delta) ?? false)
                  }
                  maybeShowAutocomplete={() => autocompleteRef.current?.onMaybeShowAutocomplete()}
                  hideAutocomplete={() => autocompleteRef.current?.onHideAutocomplete() ?? false}
                  aria-haspopup="listbox"
                  aria-expanded={popup.id !== null || undefined}
                  aria-activedescendant={popup.activeDescendant ?? undefined}
                  aria-controls={popup.id ?? undefined}
                  aria-invalid={textValue.length > maxCharacterCount}
                  aria-describedby={ariaDescribedBy}
                  aria-labelledby={ariaLabelledBy ?? (accessibilityLabel != null ? undefined : undefined)}
                  aria-autocomplete="list"
                />
              </FocusRing>
              {buttons}
              <div ref={appLauncherAnchorRef} className={styles.hiddenAppLauncherAnchor} />
            </div>
          </div>
          {showDiscovery ? (
            <ApplicationCommandDiscovery ref={discoveryRef} commands={applicationCommands} onPopupChange={setPopup} />
          ) : null}
          <Autocomplete
            ref={autocompleteRef}
            editorRef={editorRef}
            type={type}
            textValue={textValue}
            targetRef={containerRef}
            editorHeight={editorHeight}
            editorScrollerRef={scrollerRef}
            barsHeight={hasFloatingBar ? 40 : 0}
            onPopupChange={setPopup}
            onSendMessage={(text) => void handleSubmit(text)}
          />
          {showCharacterCount ? (
            <CharacterCount
              type={type}
              textValue={textValue}
              className={characterCountClassName}
              maxCharacterCount={maxCharacterCount}
              showRemainingCharsAfterCount={showRemainingCharsAfterCount}
              canUseIncreasedMessageLength={canUseIncreasedMessageLength}
            />
          ) : null}
          {children}
        </div>
      </MessageResolversContext.Provider>
    </EditorResolversContext.Provider>
  );
};

ChannelTextArea.displayName = 'ChannelTextArea';

/** The text of a rich value as the editor would send it. */
export const richValueToText = (value: Descendant[], resolvers?: EditorResolvers) =>
  toTextValue(value, { mode: 'raw', ignoreTrailingEmptyNodes: true, resolvers });
