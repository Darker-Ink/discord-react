import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import clsx from 'clsx';
import { AccessibilityPreferencesContext, FocusRing } from '@discord-mana/components';
import { MessageAttachments } from '../attachments/MessageAttachments';
import type { APIAttachment } from '../attachments/types';
import { MessagePoll } from '../Poll/MessagePoll';
import { MessageEmbeds, type RenderEmbedMarkdown } from '../Embed/MessageEmbeds';
import type { APIEmbed } from '../Embed/types';
import type { OnMessageComponentInteraction } from '../MessageComponents/ComponentState';
import { MessageComponents } from '../MessageComponents/MessageComponents';
import {
  DEFAULT_MESSAGE_ACTIONS,
  MessageActionsContext,
  useMessageActions,
  type MessageActions,
} from '../MessageComponents/MessageActions';
import {
  createResolver,
  MessageResolversContext,
  useMessageResolvers,
  type MessageResolvers,
} from '../MessageComponents/resolvers';
import { MessageMarkdownRendererContext, type RenderMessageMarkdown } from './markdown';
import { CodedLinksEnabledContext, getMessageCodedLinks, MessageCodedLinks } from '../CodedLinks/MessageCodedLinks';
import {
  EDITED_LOCATION,
  EphemeralMessageFooter,
  MessageContent,
  MessageEditedTag,
  isCommandMessage,
  useMessageRenderedContent,
} from './MessageContent';
import {
  getMessageAccessoriesId,
  getMessageAuthor,
  getMessageContentId,
  getMessageReactionsId,
  getMessageReplyContextId,
  getMessageTimestampId,
  getMessageUsernameId,
  hasFlag,
  isSystemMessage,
  MessageAnimationContext,
  MessageHeader,
} from './MessageHeader';
import { useDisplayNameStylesEnabled } from '../DisplayNameStyles/DisplayNameStylesContext';
import { useMessageDisplayCompact } from './messageDisplay';
import { useMessageI18n } from './messageI18n';
import { MessageTimestamp } from './MessageTimestamp';
import { ExecutedCommand } from './ExecutedCommand';
import { RepliedMessage } from './RepliedMessage';
import { ForwardedMessage, isForwardedMessage } from './ForwardedMessage';
import { hasSystemMessageRenderer, SystemMessageContent } from '../SystemMessage/SystemMessageContent';
import { MessageStickers } from './MessageStickers';
import { Reactions, type ReactionsProps } from './Reactions';
import { ThreadMessageAccessory } from './ThreadMessageAccessory';
import { MessageHoverBarContext, MessageListHoverBar } from '../HoverBar/MessageHoverBar';
import { MessageFlags, MessageType, type APIMessage, type APIThreadChannel } from './types';
import accessoriesStyles from './MessageAccessories.module.css';
import listItemStyles from './MessageListItem.module.css';
import styles from './Message.module.css';

// Screen-reader separators the client puts in the document once and references from every message's labels.
const ARIA_LABELS = { comma: 'uid_message_comma', commaTimestamp: 'uid_message_comma_timestamp' } as const;
const REACTIONS_LABEL_ID = 'uid_message_reactions';

const useAriaLabels = (reactionsLabel: string) => {
  useEffect(() => {
    for (const [id, text] of [
      [ARIA_LABELS.comma, ','],
      [ARIA_LABELS.commaTimestamp, ','],
      [REACTIONS_LABEL_ID, reactionsLabel],
    ]) {
      if (document.getElementById(id) != null) continue;
      const element = document.createElement('div');
      element.setAttribute('id', id);
      element.innerText = text;
      element.style.display = 'none';
      document.body.appendChild(element);
    }
  }, [reactionsLabel]);
};

/** The ids a message's article is labeled by: author (or reply context), content, accessories and time. */
export const getMessageLabelledBy = (message: APIMessage) => {
  const isReply = message.type === MessageType.Reply && message.message_reference != null;
  const embeds = message.embeds ?? [];
  const hasAccessories =
    embeds.length > 0 ||
    (message.attachments?.length ?? 0) > 0 ||
    (message.sticker_items?.length ?? 0) > 0 ||
    hasFlag(message.flags, MessageFlags.HasThread) ||
    message.thread != null ||
    (message.components?.length ?? 0) > 0 ||
    message.poll != null ||
    message.type === MessageType.ThreadCreated ||
    getMessageCodedLinks(message).length > 0;
  const onlyGif = embeds.length > 0 && message.content === embeds[0].url && embeds[0].type === 'gifv';
  const hasContent = message.type !== MessageType.Default || (!onlyGif && message.content !== '');
  const system = isSystemMessage(message);
  let label = system
    ? ''
    : `${isReply ? getMessageReplyContextId(message) : getMessageUsernameId(message)} ${ARIA_LABELS.comma}`;
  if (hasContent) label += ` ${getMessageContentId(message)}`;
  if (hasAccessories) label += ` ${getMessageAccessoriesId(message)}`;
  if (!system) label += ` ${ARIA_LABELS.commaTimestamp} ${getMessageTimestampId(message)}`;
  return label.trim();
};

export const getMessageDescribedBy = (message: APIMessage) =>
  (message.reactions?.length ?? 0) === 0 ? undefined : `${REACTIONS_LABEL_ID} ${getMessageReactionsId(message)}`;

export interface MessageAttachmentActions {
  onEdit: (attachment: APIAttachment) => void;
  onRemove: (attachment: APIAttachment) => void;
}

export interface MessageProps {
  /** The message, as the REST API or gateway sends it. */
  message: APIMessage;
  /** Markdown renderer for the content and Text Displays; without one the raw text shows. */
  renderMarkdown?: RenderMessageMarkdown;
  /** Markdown renderer for rich embeds' titles, descriptions and field values. */
  renderEmbedMarkdown?: RenderEmbedMarkdown;
  /** Called when a button is clicked or a select changes; see `OnMessageComponentInteraction`. */
  onInteraction?: OnMessageComponentInteraction<APIMessage>;
  /** Users, roles, channels, emoji and avatar URLs the client would read from its stores. */
  resolvers?: MessageResolvers;
  /** Link buttons, premium buttons and "Dismiss message". */
  actions?: Partial<MessageActions>;
  /** Shows the remove-embeds button (the author's own message, or with Manage Messages). */
  onSuppressEmbeds?: MouseEventHandler<HTMLElement>;
  /** Shows buttons on the attachments to edit and remove them (the author's own message). */
  attachmentActions?: MessageAttachmentActions;
  /** Clicking a reaction (the client adds or removes the viewer's reaction). */
  onReactionClick?: ReactionsProps['onReactionClick'];
  /** Clicking the reply bar (the client jumps to the replied message). */
  onClickReply?: MouseEventHandler<HTMLElement>;
  /** Puts something around a reaction, e.g. a popout with who reacted. */
  renderReaction?: ReactionsProps['renderReaction'];
  /** The reactions can only be looked at. */
  areReactionsReadOnly?: boolean;
  /** After the reactions: the button that adds another one. */
  addReactionButton?: ReactNode;
  /** After the author's name and role icon. */
  authorBadge?: ReactNode;
  /** The author started the forum post that the message is in. */
  isOriginalPoster?: boolean;
  /** The viewer's id: highlights the message when it mentions them. */
  currentUserId?: string;
  /** Whether the message pings the viewer. Without it, `currentUserId` is looked up in the mentions. */
  mentioned?: boolean;
  /** Fades the text while the message is being sent, or makes it red when that failed. */
  sendState?: 'sending' | 'failed';
  /** What went wrong with an app's command, in place of "This interaction failed". */
  interactionError?: string;
  /** Leaves out who wrote it and when, for a channel that's shown as a page. */
  contentOnly?: boolean;
  /** Leaves out when it was written. */
  hideTimestamp?: boolean;
  /** Starts a group (avatar and header); set false for follow-up messages from the same author. */
  isGroupStart?: boolean;
  /** Disables buttons and selects, as in message previews. */
  shouldDisableInteractiveComponents?: boolean;
  /** "Now" for the timestamps' "Today" and the interaction timeout (defaults to the current time). */
  now?: Date;
  className?: string;
  /** Replaces the content (e.g. an inline editor). */
  children?: ReactNode;
  /** Replaces the embeds and components (e.g. editable ones); attachments, reactions and notices still render. */
  accessories?: ReactNode;
  /** Under the content of a message that AutoMod blocked. It takes the place of the ephemeral notice. */
  automodNotice?: ReactNode;
  onClickUsername?: MouseEventHandler<HTMLElement>;
  onClickAvatar?: MouseEventHandler<HTMLImageElement>;
  /**
   * The thread started from the message, shown as a card under it (defaults to the API's `message.thread`).
   * Clicking it calls `MessageActions.onOpenThread`.
   */
  thread?: APIThreadChannel | null;
  /** The thread's last message on the card (defaults to the `getThreadMostRecentMessage` resolver). */
  threadMostRecentMessage?: APIMessage | null;
  /**
   * The buttons over the message's top right corner (e.g. `MessageHoverBarButtons`), shown while it's hovered,
   * focused with the keyboard, selected, or one of the bar's popouts is open.
   */
  hoverBar?: ReactNode;
  /** Makes the message itself focusable, with keys of its own (e.g. `useListItem`). */
  focusProps?: Pick<HTMLAttributes<HTMLDivElement>, 'tabIndex' | 'onFocus' | 'onKeyDown'>;
  /** Highlights the message as hovered, e.g. while it's being edited or its context menu is open. */
  selected?: boolean;
  /** Marks the message the chat input is replying to. */
  replying?: boolean;
  /**
   * Draws the message like the client's compact message display (time, name and content on one line, no
   * avatar). Defaults to `MessageDisplayCompactContext`, the list-wide setting.
   */
  compact?: boolean;
  /**
   * Draws the cards the client shows for invite, server template and build override links in the content (on by
   * default). Their data comes from the `getInvite`, `getGuildTemplate` and `getBuildOverride` resolvers; links
   * whose resolver is missing stay plain links.
   */
  renderCodedLinks?: boolean;
}

const isMentioned = (message: APIMessage, currentUserId: string | undefined) =>
  currentUserId != null &&
  (message.mention_everyone === true || (message.mentions ?? []).some((user) => user.id === currentUserId));

type AccessoriesProps = Pick<
  MessageProps,
  | 'message'
  | 'renderEmbedMarkdown'
  | 'onInteraction'
  | 'onSuppressEmbeds'
  | 'attachmentActions'
  | 'shouldDisableInteractiveComponents'
  | 'onReactionClick'
  | 'renderReaction'
  | 'areReactionsReadOnly'
  | 'addReactionButton'
  | 'accessories'
  | 'now'
  | 'threadMostRecentMessage'
  | 'currentUserId'
> & { isMessageSnapshot?: boolean; isBlocked?: boolean; thread?: APIThreadChannel | null; compact?: boolean };

const MessageAccessories = (props: AccessoriesProps) => {
  const {
    message,
    renderEmbedMarkdown,
    onInteraction,
    onSuppressEmbeds,
    attachmentActions,
    shouldDisableInteractiveComponents,
    onReactionClick,
    renderReaction,
    areReactionsReadOnly,
    addReactionButton,
    accessories,
    now,
    thread,
    threadMostRecentMessage,
    compact = false,
    currentUserId,
    isBlocked = false,
  } = props;
  const renderCodedLinks = useContext(CodedLinksEnabledContext);
  const actions = useMessageActions();
  const resolvers = useMessageResolvers();
  const isComponentsV2 = hasFlag(message.flags, MessageFlags.IsComponentsV2);
  const attachments = message.attachments ?? [];
  const embeds: APIEmbed[] = message.embeds ?? [];
  const components = message.components ?? [];
  const hasMedia = attachments.length > 0 || embeds.length > 0;
  const sensitiveNotice = hasMedia || components.length > 0 ? resolvers.renderSensitiveNotice?.() : null;
  // The API drops embeds of messages with SUPPRESS_EMBEDS; system messages never show theirs.
  const renderEmbeds = !isSystemMessage(message) && !hasFlag(message.flags, MessageFlags.SuppressEmbeds);
  const isEphemeral = hasFlag(message.flags, MessageFlags.Ephemeral);
  return (
    <div id={getMessageAccessoriesId(message)} className={accessoriesStyles.container}>
      {isForwardedMessage(message) ? (
        <ForwardedMessage
          message={message}
          renderAccessories={(snapshot) => (
            <MessageAccessories
              {...props}
              accessories={undefined}
              thread={undefined}
              message={snapshot}
              isMessageSnapshot
            />
          )}
        />
      ) : null}
      {renderCodedLinks ? (
        <MessageCodedLinks
          message={message}
          channelType={resolvers.resolveChannel?.(message.channel_id)?.type}
          currentUserId={currentUserId}
        />
      ) : null}
      {renderCodedLinks ? resolvers.renderGifts?.() : null}
      {attachments.length > 0 && message.poll == null && !isComponentsV2 ? (
        <MessageAttachments
          attachments={attachments}
          message={message}
          canDeleteAttachments={attachmentActions !== undefined}
          onEditAttachment={attachmentActions?.onEdit}
          onRemoveAttachment={attachmentActions?.onRemove}
        />
      ) : null}
      {resolvers.renderAction?.()}
      {(message.sticker_items?.length ?? 0) > 0 ? <MessageStickers stickers={message.sticker_items ?? []} /> : null}
      {accessories === undefined && message.poll != null ? (
        <div className={accessoriesStyles.pollContainer}>
          <MessagePoll
            poll={message.poll}
            now={now}
            onVote={actions.onPollVote && ((answerIds) => actions.onPollVote?.(message, answerIds))}
            onShowVotes={actions.onShowPollVotes && ((answerId) => actions.onShowPollVotes?.(message, answerId))}
          />
        </div>
      ) : null}
      {accessories !== undefined ? accessories : null}
      {accessories === undefined && embeds.length > 0 && renderEmbeds ? (
        <MessageEmbeds
          embeds={embeds}
          message={message}
          renderMarkdown={renderEmbedMarkdown}
          onSuppressEmbeds={isEphemeral ? undefined : onSuppressEmbeds}
        />
      ) : null}
      {hasMedia ? sensitiveNotice : null}
      {accessories === undefined && components.length > 0 ? (
        <MessageComponents
          components={components}
          message={message}
          onInteraction={onInteraction}
          shouldDisableInteractiveComponents={shouldDisableInteractiveComponents}
        />
      ) : null}
      {hasMedia ? null : sensitiveNotice}
      <MessageEditedTag message={message} compact={compact} location={EDITED_LOCATION.AFTER_ACCESSORIES} />
      {(message.reactions?.length ?? 0) > 0 ? (
        <Reactions
          message={message}
          onReactionClick={onReactionClick}
          renderReaction={renderReaction}
          readOnly={areReactionsReadOnly}
          addButton={addReactionButton}
        />
      ) : null}
      {isEphemeral && !isBlocked ? <EphemeralMessageFooter onDismiss={actions.onDismissMessage} /> : null}
      {thread != null ? (
        <ThreadMessageAccessory
          thread={thread}
          mostRecentMessage={
            threadMostRecentMessage !== undefined
              ? threadMostRecentMessage
              : resolvers.getThreadMostRecentMessage?.(thread.id)
          }
          isSystemMessage={isSystemMessage(message)}
          now={now}
          compact={compact}
        />
      ) : null}
    </div>
  );
};

MessageAccessories.displayName = 'MessageAccessories';

const MessageBody = ({
  message,
  renderEmbedMarkdown,
  onInteraction,
  onSuppressEmbeds,
  attachmentActions,
  currentUserId,
  mentioned = isMentioned(message, currentUserId),
  sendState,
  interactionError,
  onClickReply,
  authorBadge,
  isOriginalPoster,
  onReactionClick,
  renderReaction,
  areReactionsReadOnly,
  addReactionButton,
  isGroupStart = true,
  contentOnly = false,
  hideTimestamp = false,
  shouldDisableInteractiveComponents,
  now,
  className,
  children,
  accessories,
  automodNotice,
  onClickUsername,
  onClickAvatar,
  thread: threadProp,
  threadMostRecentMessage,
  hoverBar,
  focusProps,
  selected = false,
  replying = false,
  compact: compactProp,
}: Omit<MessageProps, 'renderMarkdown' | 'resolvers' | 'actions'>) => {
  const compact = useMessageDisplayCompact(compactProp);
  const i18n = useMessageI18n();
  useAriaLabels(i18n.REACTIONS);
  const resolver = createResolver(useMessageResolvers(), message.resolved);
  const guildId = message.guild_id ?? resolver.channel(message.channel_id)?.guild_id;
  const author = useMemo(
    () => getMessageAuthor(resolver.user(message.author.id) ?? message.author, resolver, message.member, guildId),
    [resolver, message.author, message.member, guildId],
  );
  const displayNameStylesEnabled = useDisplayNameStylesEnabled();
  const [animate, setAnimate] = useState(false);
  const animationContext = useMemo(() => ({ animate }), [animate]);
  const content = useMessageRenderedContent(message, now, { sendState, interactionError });
  const isSendingCommand = sendState === 'sending' && isCommandMessage(message);
  const isReply = message.type === MessageType.Reply;
  // System messages (joins, pins, boosts…) have no header; their renderer replaces the content.
  const system = isSystemMessage(message);
  const thread = threadProp !== undefined ? threadProp : message.thread;
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);
  const [hasHovered, setHasHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hasFocused, setHasFocused] = useState(false);
  const [openPopouts, setOpenPopouts] = useState<ReadonlySet<string>>(() => new Set());
  const setPopoutOpen = useCallback(
    (key: string, open: boolean) =>
      setOpenPopouts((previous) => {
        if (previous.has(key) === open) return previous;
        const next = new Set(previous);
        if (open) next.add(key);
        else next.delete(key);
        return next;
      }),
    [],
  );
  const hasOpenPopout = openPopouts.size > 0;
  const hoverBarContext = useMemo(
    () => ({ message, setPopoutOpen, hasOpenPopout }),
    [message, setPopoutOpen, hasOpenPopout],
  );
  const isSelected = selected || openPopouts.size > 0 || (keyboardModeEnabled && focused);
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    focusProps?.onFocus?.(event);
    const active = event.currentTarget.ownerDocument.activeElement;
    if (event.target === event.currentTarget || event.currentTarget.contains(active)) {
      setHasFocused(true);
      setFocused(true);
    }
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const active = event.currentTarget.ownerDocument.activeElement;
    if (event.target === event.currentTarget || !event.currentTarget.contains(active)) setFocused(false);
  };
  // The client skips the bar on ephemeral messages, unless they're there to be sent again.
  const showHoverBar =
    hoverBar != null &&
    (sendState === 'failed' || !hasFlag(message.flags, MessageFlags.Ephemeral)) &&
    (hasHovered || hasFocused || openPopouts.size > 0);
  const article = (
    <FocusRing offset={{ left: 4, right: 4 }}>
      <div
        {...focusProps}
        className={clsx(
          className,
          listItemStyles.message,
          { [listItemStyles.cozyMessage]: !compact },
          {
            [listItemStyles.mentioned]: mentioned,
            [listItemStyles.ephemeral]: hasFlag(message.flags, MessageFlags.Ephemeral),
            [styles.isSending]: isSendingCommand,
            [listItemStyles.automodMessage]: automodNotice != null,
            [listItemStyles.systemMessage]: system,
            [listItemStyles.groupStart]: !contentOnly && (isGroupStart || isReply),
            [listItemStyles.selected]: isSelected,
            [listItemStyles.replying]: replying,
          },
          {
            [styles.withDisplayNameStyles]:
              displayNameStylesEnabled && author.displayNameStyles != null && author.guildId == null,
            [styles.wrapper]: true,
            [styles.compact]: compact,
            [styles.cozy]: !compact,
            [styles.contentOnly]: contentOnly,
            // An editor in place of the content has popups that would be cut off.
            [styles.zalgo]: children == null,
            [styles.hasThread]: thread != null,
            [styles.hasReply]: isReply,
            [styles.isSystemMessage]: system,
          },
        )}
        aria-setsize={-1}
        aria-roledescription={i18n.MESSAGE}
        aria-labelledby={getMessageLabelledBy(message)}
        aria-describedby={getMessageDescribedBy(message)}
        role="article"
        onFocus={onFocus}
        onBlur={onBlur}
        onMouseMove={hasHovered ? undefined : () => setHasHovered(true)}
        onMouseEnter={() => setAnimate(true)}
        onMouseLeave={() => setAnimate(false)}
      >
        {!contentOnly && isReply && message.message_reference != null ? (
          <RepliedMessage
            message={message}
            referencedMessage={message.referenced_message}
            onClickReply={onClickReply}
            compact={compact}
          />
        ) : null}
        <ExecutedCommand message={message} compact={compact} />
        <div className={styles.contents}>
          {system || contentOnly ? null : isGroupStart || isReply || compact ? (
            <MessageHeader
              message={message}
              author={author}
              authorBadge={authorBadge}
              isOriginalPoster={isOriginalPoster}
              compact={compact}
              hideTimestamp={hideTimestamp}
              showTimestampOnHover={!isGroupStart && compact && !isReply}
              onClickUsername={onClickUsername}
              onClickAvatar={onClickAvatar}
              ariaDescribedBy={
                isReply && message.referenced_message != null ? getMessageReplyContextId(message) : undefined
              }
            />
          ) : (
            <MessageTimestamp
              compact
              timestamp={message.timestamp}
              isInline={false}
              id={getMessageTimestampId(message)}
              isVisibleOnlyOnHover
              cozyAlt
            />
          )}
          {system && hasSystemMessageRenderer(message) ? (
            <MessageContent message={message} content={null} compact={compact}>
              <SystemMessageContent message={message} currentUserId={currentUserId} compact={compact} />
            </MessageContent>
          ) : (
            <MessageContent
              message={message}
              content={content}
              compact={compact}
              className={clsx({
                [styles.isSending]: sendState === 'sending' && !isSendingCommand,
                [styles.isFailed]: sendState === 'failed' && automodNotice == null,
              })}
            >
              {children ??
                (automodNotice != null ? (
                  <>
                    {content}
                    {automodNotice}
                  </>
                ) : undefined)}
            </MessageContent>
          )}
        </div>
        <MessageAccessories
          message={message}
          now={now}
          renderEmbedMarkdown={renderEmbedMarkdown}
          onInteraction={onInteraction}
          onSuppressEmbeds={onSuppressEmbeds}
          attachmentActions={attachmentActions}
          shouldDisableInteractiveComponents={shouldDisableInteractiveComponents}
          onReactionClick={onReactionClick}
          renderReaction={renderReaction}
          areReactionsReadOnly={areReactionsReadOnly}
          addReactionButton={addReactionButton}
          accessories={accessories}
          isBlocked={automodNotice != null}
          thread={thread}
          threadMostRecentMessage={threadMostRecentMessage}
          compact={compact}
          currentUserId={currentUserId}
        />
        {showHoverBar ? (
          <div className={styles.buttonContainer}>
            <MessageListHoverBar
              isHeader={!compact && (isGroupStart || isReply) && !system}
              isReply={!compact && isReply && message.message_reference != null}
            >
              {hoverBar}
            </MessageListHoverBar>
          </div>
        ) : null}
      </div>
    </FocusRing>
  );
  return (
    <MessageHoverBarContext.Provider value={hoverBarContext}>
      <MessageAnimationContext value={animationContext}>{article}</MessageAnimationContext>
    </MessageHoverBarContext.Provider>
  );
};

MessageBody.displayName = 'MessageBody';

/**
 * A chat message drawn like the client's cozy message: avatar, header (name, app tag, time), content, then the
 * accessories (attachments, embeds, components, edited tag, ephemeral notice). Wrap it in `MessageListItem`
 * inside a list to get the chat's `li`.
 */
export const Message = ({ renderMarkdown, resolvers, actions, renderCodedLinks, ...props }: MessageProps) => {
  const parentResolvers = useMessageResolvers();
  const parentActions = useMessageActions();
  const mergedResolvers = useMemo(
    () => (resolvers != null ? { ...parentResolvers, ...resolvers } : parentResolvers),
    [parentResolvers, resolvers],
  );
  const mergedActions = useMemo(
    () => (actions != null ? { ...DEFAULT_MESSAGE_ACTIONS, ...parentActions, ...actions } : parentActions),
    [parentActions, actions],
  );
  let body = (
    <MessageResolversContext.Provider value={mergedResolvers}>
      <MessageActionsContext.Provider value={mergedActions}>
        <MessageBody {...props} />
      </MessageActionsContext.Provider>
    </MessageResolversContext.Provider>
  );
  if (renderCodedLinks != null)
    body = <CodedLinksEnabledContext.Provider value={renderCodedLinks}>{body}</CodedLinksEnabledContext.Provider>;
  return renderMarkdown != null ? (
    <MessageMarkdownRendererContext.Provider value={renderMarkdown}>{body}</MessageMarkdownRendererContext.Provider>
  ) : (
    body
  );
};

Message.displayName = 'Message';

/** The chat list's `li` around a message (put it in a list with `list-style: none`, like the chat's `ol`). */
export const MessageListItem = ({
  message,
  children,
  ...props
}: HTMLAttributes<HTMLLIElement> & {
  message: Pick<APIMessage, 'id' | 'channel_id'>;
  children: ReactNode;
}) => (
  <FocusRing offset={{ left: 4, right: 4 }}>
    <li
      {...props}
      id={`chat-messages-${message.channel_id}-${message.id}`}
      className={listItemStyles.messageListItem}
      aria-setsize={-1}
    >
      {children}
    </li>
  </FocusRing>
);

MessageListItem.displayName = 'MessageListItem';
