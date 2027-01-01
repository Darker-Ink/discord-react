import type { OnboardingOption } from '@discord/core';
import clsx from 'clsx';
import { Badge, CheckmarkLargeIcon, Clickable, Emoji, Text } from 'discord-mana';
import { useState } from 'react';
import styles from './AnswerCard.module.css';
import { CommonCount } from './CommonCount';

interface AnswerCardProps {
  option: OnboardingOption;
  isPicked: boolean;
  isNew: boolean;

  /** Shows for a moment after the answer is picked. */
  commonCount?: number;

  onPick: (isPicked: boolean) => void;
}

export const AnswerCard = ({ option, isPicked, isNew, commonCount = 0, onPick }: AnswerCardProps) => {
  const { title, description, emoji } = option;
  const [isJustPicked, setJustPicked] = useState(false);
  const showsNew = isNew && !isPicked;

  const toggle = () => {
    setJustPicked(!isPicked);
    onPick(!isPicked);
  };

  return (
    <Clickable
      className={clsx(styles.card, isPicked && styles.picked, showsNew && styles.new)}
      aria-pressed={isPicked}
      onClick={toggle}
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

      {isPicked && isJustPicked && commonCount > 0 && <CommonCount className={styles.common} count={commonCount} />}

      {showsNew && (
        <div className={styles.badge}>
          <Badge type="new" variant="primary" />
        </div>
      )}
    </Clickable>
  );
};
