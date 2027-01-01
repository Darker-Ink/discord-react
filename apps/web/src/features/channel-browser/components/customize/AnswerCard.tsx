import type { OnboardingOption } from '@discord/core';
import clsx from 'clsx';
import { Badge, CheckmarkLargeIcon, Clickable, Emoji, Text } from 'discord-mana';
import styles from './AnswerCard.module.css';

interface AnswerCardProps {
  option: OnboardingOption;
  isPicked: boolean;
  isNew: boolean;
  onPick: (isPicked: boolean) => void;
}

export const AnswerCard = ({ option, isPicked, isNew, onPick }: AnswerCardProps) => {
  const { title, description, emoji } = option;
  const showsNew = isNew && !isPicked;

  return (
    <Clickable
      className={clsx(styles.card, isPicked && styles.picked, showsNew && styles.new)}
      aria-pressed={isPicked}
      onClick={() => onPick(!isPicked)}
    >
      {(emoji?.id ?? emoji?.name) && (
        <Emoji className={styles.emoji} emojiId={emoji?.id} emojiName={emoji?.name ?? ''} animated={emoji?.animated} />
      )}

      <div className={styles.text}>
        <Text variant="body-md/medium" color="text-strong">
          {title}
        </Text>

        {description && (
          <Text variant="body-xs/normal" color="text-default">
            {description}
          </Text>
        )}
      </div>

      <div className={styles.check}>
        <CheckmarkLargeIcon size="custom" width={10} height={10} color="white" />
      </div>

      {showsNew && (
        <div className={styles.badge}>
          <Badge type="new" variant="primary" />
        </div>
      )}
    </Clickable>
  );
};
