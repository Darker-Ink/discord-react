import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ChevronSmallDownIcon, Clickable, Heading, Text, tokens } from 'discord-mana';
import { useState } from 'react';
import { getBoostQuestions } from '@/features/boosts/lib/boostQuestions';
import styles from './BoostQuestions.module.css';

/** Questions about boosts. A click shows the answer, one at a time. */
export const BoostQuestions = () => {
  const [openIndex, setOpenIndex] = useState<number>();
  const [hoveredIndex, setHoveredIndex] = useState<number>();

  return (
    <div className={styles.questions}>
      <Heading variant="heading-xl/medium">{intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_HEADING)}</Heading>

      <ul className={styles.list}>
        {getBoostQuestions().map(({ question, answer }, index) => {
          const isOpen = index === openIndex;

          return (
            <Clickable
              key={question}
              tag="li"
              className={clsx(styles.item, isOpen && styles.open)}
              onClick={() => setOpenIndex(isOpen ? undefined : index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(undefined)}
            >
              <div className={styles.question}>
                <Text
                  tag="span"
                  variant="heading-sm/semibold"
                  color={isOpen || index === hoveredIndex ? 'text-strong' : 'text-muted'}
                  className={styles.text}
                >
                  {question}
                </Text>

                <ChevronSmallDownIcon
                  size="sm"
                  color={tokens.colors.INTERACTIVE_ICON_DEFAULT}
                  className={styles.chevron}
                />
              </div>

              {isOpen && (
                <Text variant="body-sm/medium" color="text-muted" className={styles.answer}>
                  {answer}
                </Text>
              )}
            </Clickable>
          );
        })}
      </ul>
    </div>
  );
};
