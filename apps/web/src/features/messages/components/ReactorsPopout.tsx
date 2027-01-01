import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Clickable,
  Emoji,
  getUnicodeEmojiBySurrogates,
  NitroWheelIcon,
  ReactionType,
  Text,
  type MessageReaction,
} from 'discord-mana';
import type { ReactNode } from 'react';
import { openReactions } from '@/features/message-modals';
import { formatReactors } from '@/features/messages/lib/formatReactors';
import { toggleReaction } from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import styles from './ReactorsPopout.module.css';

interface ReactorsPopoutProps {
  message: Message;
  reaction: MessageReaction;

  /** At least one. */
  names: string[];

  isReadOnly: boolean;
  onHoverChange: (isHovered: boolean) => void;

  /** More about a custom emoji. */
  details: ReactNode;
}

const getEmojiName = ({ id, name }: MessageReaction['emoji']) => {
  return `:${(id ? name : getUnicodeEmojiBySurrogates(name ?? '')?.names[0]) ?? name}:`;
};

/** Lets the user join in. Without Nitro it only says when they already did. */
const BurstSection = ({ message, reaction }: Pick<ReactorsPopoutProps, 'message' | 'reaction'>) => {
  const canBurst = useNitroFeature('superReactions');

  if (!reaction.meBurst && !canBurst) {
    return null;
  }

  const addReaction = () => {
    toggleReaction(message, reaction.emoji, { isBurst: true, location: ReactionLocation.Inline });
  };

  return (
    <div className={styles.burst}>
      {canBurst && <NitroWheelIcon size="md" className={styles.nitro} color="currentColor" />}

      {reaction.meBurst ? (
        <Text variant="body-sm/normal" className={styles.text}>
          {intl.string(t.SUPER_REACTION_TOOLTIP_CTA_REACTED)}
        </Text>
      ) : (
        <Clickable onClick={addReaction}>
          <Text variant="body-sm/normal" className={styles.text}>
            {intl.string(t.SUPER_REACTION_TOOLTIP_CTA)}
          </Text>
        </Clickable>
      )}
    </div>
  );
};

/** Who reacted with an emoji. A click shows everyone. */
export const ReactorsPopout = ({
  message,
  reaction,
  names,
  isReadOnly,
  onHoverChange,
  details,
}: ReactorsPopoutProps) => {
  const { emoji, type, count, burstCount } = reaction;
  const isBurst = type === ReactionType.BURST;

  const reactors = (
    <>
      <Emoji emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} size="jumbo" />

      <Text variant="body-sm/normal" className={styles.text}>
        {formatReactors(names, { count: isBurst ? burstCount : count, emojiName: getEmojiName(emoji), isBurst })}
      </Text>
    </>
  );

  const openModal = () => {
    onHoverChange(false);
    void openReactions(message, { emoji, type });
  };

  return (
    <div className={styles.popout} onMouseEnter={() => onHoverChange(true)} onMouseLeave={() => onHoverChange(false)}>
      {isReadOnly && !isBurst ? (
        <div className={clsx(styles.reactors, styles.readOnly)}>{reactors}</div>
      ) : (
        <Clickable className={styles.reactors} onClick={openModal}>
          {reactors}
        </Clickable>
      )}

      {isBurst && <BurstSection message={message} reaction={reaction} />}
      {details}
    </div>
  );
};
