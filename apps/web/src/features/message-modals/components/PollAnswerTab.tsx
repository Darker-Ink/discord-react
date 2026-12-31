import clsx from 'clsx';
import { Clickable, Emoji, Text, type APIPollMedia } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';
import styles from './PollAnswerTab.module.css';

interface PollAnswerTabProps {
  media: APIPollMedia;
  votes: number;
  isSelected: boolean;
  onSelect: () => void;
}

export const PollAnswerTab = ({ media: { emoji, text }, votes, isSelected, onSelect }: PollAnswerTabProps) => (
  <Clickable
    role="tab"
    aria-selected={isSelected}
    aria-label={`${pluralize(votes, 'vote')} for ${text}`}
    className={clsx(styles.tab, { [styles.selected]: isSelected })}
    onClick={onSelect}
  >
    {emoji && <Emoji className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />}

    <Text variant="body-md/semibold" lineClamp={1} title={text}>
      {text}
    </Text>

    <Text className={styles.votes} variant="body-md/semibold">
      ({votes.toLocaleString()})
    </Text>
  </Clickable>
);
