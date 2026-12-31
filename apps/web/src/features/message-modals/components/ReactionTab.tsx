import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { Clickable, Emoji, ReactionType, Text, Tooltip, type MessageReaction } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';
import { getEmojiLabel, getReactionCount } from '@/features/message-modals/lib/reactions';
import styles from './ReactionTab.module.css';

interface ReactionTabProps {
  reaction: MessageReaction;

  /** The colors of a super reaction's emoji. */
  colors?: string[];

  isSelected: boolean;
  onSelect: () => void;
}

export const ReactionTab = ({ reaction, colors, isSelected, onSelect }: ReactionTabProps) => {
  const { emoji, type } = reaction;
  const count = getReactionCount(reaction);
  const label = getEmojiLabel(emoji);
  const isSuper = type === ReactionType.BURST;

  const description = isSuper ? pluralize(count, 'super reaction') : pluralize(count, 'reaction');

  return (
    <Tooltip asContainer position="left" text={label}>
      <Clickable
        role="tab"
        aria-selected={isSelected}
        aria-label={`${label} ${description}`}
        className={clsx(styles.tab, { [styles.selected]: isSelected, [styles.super]: isSuper })}
        style={isSuper && colors?.[0] ? ({ '--super-color': colors[0] } as CSSProperties) : undefined}
        onClick={onSelect}
      >
        <Emoji className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />

        <Text className={styles.count} variant="body-sm/semibold">
          {count}
        </Text>
      </Clickable>
    </Tooltip>
  );
};
