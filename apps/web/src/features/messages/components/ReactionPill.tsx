import type { Message } from '@discord/core';
import { Popout, ReactionType, type MessageReaction } from 'discord-mana';
import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { EmojiDetails } from '@/features/expression-sources';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useReactorNames } from '@/features/messages/hooks/useReactorNames';
import { ReactToJoin } from '@/features/previews';
import { useHoverDelay } from '@/shared/hooks/useHoverDelay';
import { ReactorsPopout } from './ReactorsPopout';

/** In milliseconds. */
const SHOW_DELAY = 500;
const BURST_SHOW_DELAY = 750;
const HIDE_DELAY = 200;

/** Keeps the popout below the bar at the top of the chat. */
const AVOIDANCE_PADDING = { top: 120 };

interface ReactionPillProps {
  message: Message;
  reaction: MessageReaction;

  /** The pill itself. */
  children: ReactNode;
}

interface HoveredReactionProps extends Omit<ReactionPillProps, 'children'> {
  targetRef: RefObject<HTMLDivElement | null>;
  onHoverChange: (isHovered: boolean) => void;
}

/** Nothing shows before there's a name. */
const HoveredReaction = ({ message, reaction, targetRef, onHoverChange }: HoveredReactionProps) => {
  const { guildId, channelAbilities } = useMessageContext();
  const names = useReactorNames(message, reaction, guildId);
  const [hasDetails, setHasDetails] = useState(false);
  const emojiId = reaction.emoji.id;

  return (
    <Popout
      targetElementRef={targetRef}
      shouldShow={names.length > 0}
      position="top"
      align="center"
      avoidancePadding={hasDetails ? undefined : AVOIDANCE_PADDING}
      renderPopout={({ updatePosition }) => (
        <ReactorsPopout
          message={message}
          reaction={reaction}
          names={names}
          isReadOnly={!channelAbilities.canUseReactions}
          onHoverChange={onHoverChange}
          details={
            emojiId && (
              <EmojiDetails
                emojiId={emojiId}
                isOpen={hasDetails}
                onOpenChange={setHasDetails}
                onClose={() => onHoverChange(false)}
                onResize={updatePosition}
              />
            )
          }
        />
      )}
    >
      {() => null}
    </Popout>
  );
};

/** A reaction in the chat. When the mouse stays on it, it shows who reacted. */
export const ReactionPill = ({ message, reaction, children }: ReactionPillProps) => {
  const { guildId, channelAbilities } = useMessageContext();
  const { canUseReactions, isVisitor } = channelAbilities;
  const targetRef = useRef<HTMLDivElement>(null);

  const { isShown, handleHoverChange } = useHoverDelay({
    showDelay: reaction.type === ReactionType.BURST ? BURST_SHOW_DELAY : SHOW_DELAY,
    hideDelay: HIDE_DELAY,
  });

  return (
    <>
      <div
        ref={targetRef}
        onMouseEnter={() => canUseReactions && handleHoverChange(true)}
        onMouseLeave={() => handleHoverChange(false)}
      >
        {isVisitor && guildId ? <ReactToJoin guildId={guildId}>{children}</ReactToJoin> : children}
      </div>

      {isShown && (
        <HoveredReaction
          message={message}
          reaction={reaction}
          targetRef={targetRef}
          onHoverChange={handleHoverChange}
        />
      )}
    </>
  );
};
