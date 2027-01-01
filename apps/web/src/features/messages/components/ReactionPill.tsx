import type { Message } from '@discord/core';
import { Popout, ReactionType, type MessageReaction } from 'discord-mana';
import { useRef, type ReactNode, type RefObject } from 'react';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useReactorNames } from '@/features/messages/hooks/useReactorNames';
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

  return (
    <Popout
      targetElementRef={targetRef}
      shouldShow={names.length > 0}
      position="top"
      align="center"
      avoidancePadding={AVOIDANCE_PADDING}
      renderPopout={() => (
        <ReactorsPopout
          message={message}
          reaction={reaction}
          names={names}
          isReadOnly={!channelAbilities.canUseReactions}
          onHoverChange={onHoverChange}
        />
      )}
    >
      {() => null}
    </Popout>
  );
};

/** A reaction in the chat. When the mouse stays on it, it shows who reacted. */
export const ReactionPill = ({ message, reaction, children }: ReactionPillProps) => {
  const { canUseReactions } = useMessageContext().channelAbilities;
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
        {children}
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
