import { memo, type MouseEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import {
  Clickable,
  isThemeDark,
  RichTooltipProvider,
  Tooltip,
  useDecorations,
  useThemeContext,
} from '@discord-mana/components';
import { Emoji, type EmojiSize } from '../Emoji/Emoji';
import { useMessageResolvers } from '../MessageComponents/resolvers';
import { getMessageReactionsId } from './MessageHeader';
import { useMessageI18n } from './messageI18n';
import { getSuperReactionColors } from './superReactionColors';
import type { APIMessage, APIReaction, APIReactionEmoji } from './types';
import chatStyles from './Reactions.module.css';
import fixedStyles from './ReactionsNoChatFontScaling.module.css';

export const ReactionType = { NORMAL: 0, BURST: 1 } as const;

export type ReactionType = (typeof ReactionType)[keyof typeof ReactionType];

/** A reaction pill as the client counts it: super reactions and normal reactions show separately. */
export interface MessageReaction {
  emoji: APIReactionEmoji;
  count: number;
  burstCount: number;
  me: boolean;
  meBurst: boolean;
  /** The colors of the emoji, for a super reaction. */
  burstColors?: string[];
  type: ReactionType;
}

/** Splits the API's reactions into the pills the client shows (super reactions first). */
export const getMessageReactions = (reactions: readonly APIReaction[]): MessageReaction[] =>
  reactions
    .filter((reaction) => (reaction.count_details?.normal ?? reaction.count) + (reaction.count_details?.burst ?? 0) > 0)
    .flatMap((reaction) => {
      const count = Math.max(0, reaction.count_details?.normal ?? reaction.count);
      const burstCount = Math.max(0, reaction.count_details?.burst ?? 0);
      const base = {
        emoji: reaction.emoji,
        count,
        burstCount,
        me: reaction.me,
        meBurst: reaction.me_burst ?? false,
        burstColors: reaction.burst_colors,
      };
      const pills: MessageReaction[] = [];
      if (burstCount > 0) pills.push({ ...base, type: ReactionType.BURST });
      if (count > 0) pills.push({ ...base, type: ReactionType.NORMAL });
      return pills;
    });

/** The digit-width the client reserves for a count (12px per digit). */
const getCountWidth = (value: number) => Math.ceil(Math.log10(value + 1)) * 12;

export interface ReactionsProps {
  message: Pick<APIMessage, 'id' | 'reactions'>;
  /** Called when a reaction is clicked; `me` is whether the viewer had reacted (so it should be removed). */
  onReactionClick?: (emoji: APIReactionEmoji, options: { me: boolean; burst: boolean }) => void;
  /** Makes the pills read-only (the client does without permission to react). */
  readOnly?: boolean;
  /** Content for a reaction's tooltip, e.g. who reacted. */
  renderTooltip?: (reaction: MessageReaction) => ReactNode;
  /** After the pills: the button that adds another reaction. */
  addButton?: ReactNode;
}

export interface ReactionProps {
  reaction: MessageReaction;
  readOnly?: boolean;
  onReactionClick?: ReactionsProps['onReactionClick'];
  renderTooltip?: ReactionsProps['renderTooltip'];
  /** Hides the count (the forum's default reaction, which nobody used yet). */
  hideCount?: boolean;
  /** Sizes the pill with the chat's font scale (rem), like the message list; `false` uses pixels. */
  useChatFontScaling?: boolean;
  /** The client's emoji size key for the emoji image. */
  emojiSize?: EmojiSize;
  className?: string;
}

/** One reaction pill: the emoji and its count, which reacts (or removes the viewer's reaction) on click. */
export const Reaction = memo(
  ({
    reaction,
    readOnly = false,
    onReactionClick,
    renderTooltip,
    hideCount = false,
    useChatFontScaling = true,
    emojiSize = 'reaction',
    className,
  }: ReactionProps) => {
    const i18n = useMessageI18n();
    const resolvers = useMessageResolvers();
    const classes = useChatFontScaling ? chatStyles : fixedStyles;
    const isBurst = reaction.type === ReactionType.BURST;
    const me = isBurst ? reaction.meBurst : reaction.me;
    const { theme } = useThemeContext();
    const isColored = useDecorations().superReactions && isBurst;
    const colors = isColored
      ? getSuperReactionColors(reaction.burstColors ?? [], isThemeDark(theme) ? 'dark' : 'light')
      : null;
    const value = isBurst ? reaction.burstCount : reaction.count;
    const name = (resolvers.getEmojiName?.(reaction.emoji) ?? reaction.emoji.name ?? '').replace(/[:_]/g, ' ').trim();
    const handleClick = (event: MouseEvent<HTMLElement>) => {
      event.stopPropagation();
      if (readOnly) return;
      onReactionClick?.(reaction.emoji, { me, burst: isBurst });
    };
    const pill = (
      <div
        className={clsx(classes.reaction, className, {
          [classes.reactionMe]: me,
          [classes.reactionReadOnly]: readOnly,
        })}
        style={
          colors != null
            ? {
                background: `color-mix(in srgb, ${colors.background} ${colors.opacity * 100}%, transparent)`,
                borderColor: me ? colors.background : undefined,
              }
            : undefined
        }
      >
        <Clickable
          aria-expanded={false}
          className={classes.reactionInner}
          onClick={handleClick}
          aria-disabled={readOnly}
          aria-label={i18n.REACTION_LABEL(name, value, me, isBurst)}
          aria-pressed={me}
        >
          <div
            className={clsx({ [classes.burstGlow]: isColored })}
            style={colors != null ? { boxShadow: `0 0 16px ${colors.text}` } : undefined}
          />
          <div>
            <Emoji
              emojiId={reaction.emoji.id}
              emojiName={reaction.emoji.name}
              size={emojiSize}
              animated={reaction.emoji.animated}
            />
          </div>
          {hideCount ? null : (
            <div className={classes.reactionCount} style={{ minWidth: getCountWidth(value), color: colors?.text }}>
              {value}
            </div>
          )}
        </Clickable>
      </div>
    );
    if (renderTooltip == null) return <div>{pill}</div>;
    return (
      // The content is only for sight, so it isn't rendered (and loaded) before it shows.
      <RichTooltipProvider isRichTooltip>
        <Tooltip
          asContainer
          ariaHidden
          __unsupportedReactNodeAsText={renderTooltip(reaction)}
          delay={500}
          spacing={8}
          hasCaret={false}
        >
          {pill}
        </Tooltip>
      </RichTooltipProvider>
    );
  },
);

Reaction.displayName = 'Reaction';

/** The reaction pills under a message (chat font scaling, like the message list). */
export const Reactions = ({ message, onReactionClick, readOnly = false, renderTooltip, addButton }: ReactionsProps) => {
  const reactions = getMessageReactions(message.reactions ?? []);
  if (reactions.length === 0) return null;
  return (
    <div className={chatStyles.reactions} role="group" id={getMessageReactionsId(message)}>
      <div />
      {reactions.map((reaction) => (
        <Reaction
          key={`${reaction.type === ReactionType.BURST ? 'burst:' : ''}${reaction.emoji.id ?? 0}:${reaction.emoji.name}`}
          reaction={reaction}
          readOnly={readOnly}
          onReactionClick={onReactionClick}
          renderTooltip={renderTooltip}
        />
      ))}
      {addButton}
    </div>
  );
};

Reactions.displayName = 'Reactions';
