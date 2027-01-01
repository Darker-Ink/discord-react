import { intl, t } from '@discord/i18n';
import type { CSSProperties } from 'react';
import clsx from 'clsx';
import {
  Clickable,
  Emoji,
  getSuperReactionColors,
  ReactionType,
  Text,
  ThemeTypes,
  Tooltip,
  useThemeContext,
  type MessageReaction,
} from 'discord-mana';
import { getEmojiLabel, getReactionCount } from '@/features/message-modals/lib/reactions';
import styles from './ReactionTab.module.css';

interface ReactionTabProps {
  reaction: MessageReaction;

  /** The colors of a super reaction's emoji. */
  emojiColors?: string[];

  isSelected: boolean;
  onSelect: () => void;
}

export const ReactionTab = ({ reaction, emojiColors = [], isSelected, onSelect }: ReactionTabProps) => {
  const { theme } = useThemeContext();
  const { emoji, type } = reaction;
  const count = getReactionCount(reaction);
  const label = getEmojiLabel(emoji);
  const isSuper = type === ReactionType.BURST;
  const colors = isSuper ? getSuperReactionColors(emojiColors, theme === ThemeTypes.LIGHT ? 'light' : 'dark') : null;

  const description = intl.formatToPlainString(isSuper ? t.BURST_REACTION_REACTORS_A11Y : t.REACTION_REACTORS_A11Y, {
    name: label,
    n: count,
  });

  const colorStyle = colors && {
    '--super-background': colors.background,
    '--super-opacity': `${colors.opacity * 100}%`,
    '--super-text': colors.text,
  };

  return (
    <Tooltip asContainer position="left" text={label}>
      <Clickable
        aria-label={description}
        aria-pressed={isSelected}
        className={clsx(styles.tab, { [styles.selected]: isSelected, [styles.super]: colors })}
        style={(colorStyle ?? undefined) as CSSProperties | undefined}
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
