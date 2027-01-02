import { useRef, useState, type MouseEventHandler, type ReactNode } from 'react';
import clsx from 'clsx';
import { BlockInteractions, Clickable } from '@discord-mana/components';
import { ChatIcon, ImageIcon, MicrophoneIcon, ReplyIcon, SlashBoxIcon, StickerSmallIcon } from '@discord-mana/icons';
import { createResolver, useMessageResolvers } from '../MessageComponents/resolvers';
import { useRenderMarkdown } from './markdown';
import { BotTag } from './BotTag';
import { MessageContent } from './MessageContent';
import { getBotTagType, getMessageAuthor, getMessageReplyContextId, hasFlag, MessageUsername } from './MessageHeader';
import { useMessageI18n } from './messageI18n';
import { MessageUserPopout, useHasUserPopout } from './MessageUserPopout';
import { useCompactTimestampWidthClass } from './MessageTimestamp';
import { MessageGuildTagChip, UserGuildTag } from '../UserProfile/GuildTag';
import { MessageFlags, MessageType, type APIMessage, type APIUser } from './types';
import markupStyles from '../markup/markup.module.css';
import styles from './Message.module.css';

const ICON_SIZE = 20;

/** System messages that are about their author: the line has an arrow and the text, without avatar and name. */
const SYSTEM_TYPES = new Set<number>([MessageType.UserJoin, MessageType.RoleSubscriptionPurchase]);

const JoinIcon = () => (
  <svg className={styles.replyJoinIcon} width="18" height="18" viewBox="0 0 18 18">
    <path fill="#3ba55c" d="M0 8h14.2l-3.6-3.6L12 3l6 6-6 6-1.4-1.4 3.6-3.6H0" />
  </svg>
);

/**
 * The replied message's preview text, or a placeholder and icon when it has no text (the client's
 * `getReplyContent`). The thread card's last message uses it with its own classes.
 */
export const getReplyPreview = (
  message: APIMessage,
  content: ReactNode,
  i18n: ReturnType<typeof useMessageI18n>,
  classes: { content: string; trailingIcon: string } = {
    content: styles.repliedTextContent,
    trailingIcon: styles.repliedTextContentTrailingIcon,
  },
) => {
  const empty = content == null || content === '';
  const hasStickers = (message.sticker_items?.length ?? 0) > 0;
  const hasInteraction = message.interaction != null || message.interaction_metadata != null;
  const isVoice = hasFlag(message.flags, MessageFlags.IsVoiceMessage);
  let placeholder: string | undefined;
  let rendered: ReactNode;
  let trailingIcon: ReactNode;
  if (empty) {
    if (message.poll != null)
      rendered = <div className={clsx(classes.content, markupStyles.markup)}>{message.poll.question.text}</div>;
    else if (hasStickers) placeholder = i18n.CLICK_TO_SEE_STICKER;
    else if (hasInteraction) placeholder = i18n.CLICK_TO_SEE_COMMAND;
    else if (isVoice) placeholder = i18n.CLICK_TO_SEE_VOICE_MESSAGE;
    else if (hasFlag(message.flags, MessageFlags.IsComponentsV2)) placeholder = i18n.CLICK_TO_SEE_MESSAGE;
    else {
      placeholder = i18n.CLICK_TO_SEE_ATTACHMENT;
      trailingIcon = (
        <ImageIcon
          size="custom"
          color="currentColor"
          className={classes.trailingIcon}
          width={ICON_SIZE}
          height={ICON_SIZE}
        />
      );
    }
  } else rendered = <MessageContent message={message} content={content} className={classes.content} compact />;
  const iconProps = {
    size: 'custom' as const,
    color: 'currentColor',
    className: classes.trailingIcon,
    width: ICON_SIZE,
    height: ICON_SIZE,
  };
  if (hasStickers) trailingIcon = <StickerSmallIcon {...iconProps} />;
  else if (hasInteraction) trailingIcon = <SlashBoxIcon {...iconProps} />;
  else if (isVoice) trailingIcon = <MicrophoneIcon {...iconProps} width={(19 / 24) * ICON_SIZE} />;
  else if (
    ((message.attachments?.length ?? 0) > 0 || (message.embeds?.length ?? 0) > 0) &&
    message.type !== MessageType.PollResult
  )
    trailingIcon = <ImageIcon {...iconProps} />;
  return { placeholder, rendered, trailingIcon };
};

export interface RepliedMessageProps {
  /** The reply. */
  message: APIMessage;
  /**
   * The replied-to message: the reply's `referenced_message`. `null` means it was deleted, `undefined` that it
   * isn't loaded.
   */
  referencedMessage: APIMessage | null | undefined;
  onClickReply?: MouseEventHandler<HTMLElement>;
  /** The compact message display: a reply icon in place of the avatar, lined up with the timestamps. */
  compact?: boolean;
  /** The line to the message that it's for. */
  showSpine?: boolean;
}

/** The bar above a reply: spine, the replied message's avatar, author and a one-line preview. */
export const RepliedMessage = ({
  message,
  referencedMessage,
  onClickReply,
  compact = false,
  showSpine = true,
}: RepliedMessageProps) => {
  const widthClass = useCompactTimestampWidthClass(compact);
  const i18n = useMessageI18n();
  const renderMarkdown = useRenderMarkdown();
  const resolver = createResolver(useMessageResolvers(), message.resolved);
  const [hovered, setHovered] = useState(false);
  const usernameRef = useRef<HTMLElement>(null);
  const avatarRef = useRef<HTMLImageElement>(null);
  const hasPopout = useHasUserPopout();
  const toggleHovered = () => setHovered((value) => !value);
  const state = referencedMessage != null ? 'loaded' : referencedMessage === null ? 'deleted' : 'not-loaded';
  const referenced = referencedMessage ?? undefined;
  const repliedUser = referenced != null ? (resolver.user(referenced.author.id) ?? referenced.author) : null;
  const repliedAuthor = repliedUser != null ? getMessageAuthor(repliedUser, resolver, referenced?.member) : null;
  const baseAuthor = getMessageAuthor(resolver.user(message.author.id) ?? message.author, resolver, message.member);
  const isContextCommand = message.type === MessageType.ContextMenuCommand;

  const channel = resolver.channel(message.channel_id);
  const guildId = message.guild_id ?? channel?.guild_id ?? null;
  const hidden = referenced?.hidden_reply;
  const isSystem = referenced != null && SYSTEM_TYPES.has(referenced.type);

  let avatar: ReactNode;
  if (referenced == null || compact || hidden?.hasAvatar === false)
    avatar = isContextCommand ? (
      <div className={styles.replyChatIconContainer}>
        <ChatIcon size="xs" />
      </div>
    ) : (
      <div className={styles.replyBadge}>
        <ReplyIcon className={styles.replyIcon} />
      </div>
    );
  else if (isSystem) avatar = <JoinIcon />;
  else
    avatar = (
      <MessageUserPopout message={message} user={repliedUser as APIUser} guildId={guildId} targetElementRef={avatarRef}>
        {(triggerProps) => (
          <img
            ref={avatarRef}
            {...(hasPopout ? triggerProps : null)}
            alt=""
            src={resolver.avatarURL(repliedUser as APIUser, 16) ?? undefined}
            className={clsx(styles.replyAvatar, { [styles.clickable]: hasPopout })}
          />
        )}
      </MessageUserPopout>
    );

  let username: ReactNode = null;
  if (referenced != null && repliedAuthor != null && !isSystem) {
    const tagType = getBotTagType(referenced);
    const mentionsAuthor = (message.mentions ?? []).some((user) => user.id === referenced.author.id);
    username = (
      <MessageUserPopout
        message={message}
        user={repliedUser as APIUser}
        guildId={guildId}
        targetElementRef={usernameRef}
      >
        {({ onClick, ...triggerProps }, { isShown }) => (
          <MessageUsername
            userId={referenced.author.id}
            compact
            author={mentionsAuthor ? { ...repliedAuthor, nick: `@${repliedAuthor.nick}` } : repliedAuthor}
            channel={channel}
            usernameRef={usernameRef}
            popoutProps={hasPopout ? triggerProps : undefined}
            showPopout={isShown}
            onClick={hasPopout ? onClick : undefined}
            guildTag={
              <UserGuildTag
                primaryGuild={repliedUser?.primary_guild ?? referenced.author.primary_guild}
                Component={MessageGuildTagChip}
                badgeSize={12}
                className={styles.clanTagChiplet}
              />
            }
            systemTag={
              tagType != null ? (
                <BotTag className={clsx(styles.botTagCompact, styles.botTag)} type={tagType} useRemSizes />
              ) : null
            }
          />
        )}
      </MessageUserPopout>
    );
  }

  let preview: ReactNode;
  const clickHandler = state !== 'deleted' ? onClickReply : undefined;
  if (state === 'loaded' && referenced != null) {
    const content =
      referenced.content != null && referenced.content !== ''
        ? renderMarkdown(referenced.content, {
            kind: 'reply-preview',
            messageId: referenced.id,
            channelId: referenced.channel_id,
          })
        : null;
    const { placeholder, rendered, trailingIcon } =
      hidden != null
        ? { placeholder: hidden.text, rendered: undefined, trailingIcon: undefined }
        : getReplyPreview(referenced, content, i18n);
    preview = (
      <>
        <Clickable
          className={clsx(styles.repliedTextPreview, styles.clickable, {
            [styles.repliedMessageClickableSpineHovered]: hovered,
          })}
          onClick={clickHandler}
          onMouseEnter={toggleHovered}
          onMouseLeave={toggleHovered}
        >
          {/* The preview's mentions, links and spoilers don't take clicks or focus. */}
          <BlockInteractions>
            {rendered ?? <span className={styles.repliedTextPlaceholder}>{placeholder}</span>}
          </BlockInteractions>
        </Clickable>
        {trailingIcon}
      </>
    );
  } else if (state === 'not-loaded')
    preview = (
      <Clickable className={clsx(styles.repliedTextPreview, styles.clickable)} onClick={clickHandler}>
        <span className={styles.repliedTextPlaceholder}>{i18n.REPLY_NOT_LOADED}</span>
      </Clickable>
    );
  else
    preview = (
      <div className={styles.repliedTextPreview}>
        <span className={styles.repliedTextPlaceholder}>{i18n.REPLY_DELETED}</span>
      </div>
    );

  return (
    <div
      id={getMessageReplyContextId(message)}
      className={clsx(styles.repliedMessage, widthClass, isContextCommand ? styles.contextCommandMessage : null)}
      aria-label={repliedAuthor != null ? i18n.REPLYING_TO(baseAuthor.nick, repliedAuthor.nick) : undefined}
    >
      {showSpine ? (
        <Clickable
          tag="div"
          aria-label={i18n.JUMP_TO_REPLY}
          className={clsx(styles.repliedMessageClickableSpine, { [styles.repliedMessageContentHovered]: hovered })}
          onClick={onClickReply}
          onMouseEnter={toggleHovered}
          onMouseLeave={toggleHovered}
        />
      ) : null}
      {avatar}
      {username}
      {preview}
    </div>
  );
};

RepliedMessage.displayName = 'RepliedMessage';
