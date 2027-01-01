import { intl, t } from '@discord/i18n';
import { Clickable, Text } from 'discord-mana';
import styles from './QuestionExamples.module.css';

const EXAMPLES = [
  t.ONBOARDING_PROMPT_EXAMPLES_1,
  t.ONBOARDING_PROMPT_EXAMPLES_2,
  t.ONBOARDING_PROMPT_EXAMPLES_3,
  t.ONBOARDING_PROMPT_EXAMPLES_4,
];

/** Questions to start with. */
export const QuestionExamples = ({ onPick }: { onPick: (question: string) => void }) => (
  <div className={styles.section}>
    <Text variant="body-xs/normal" color="text-muted">
      {intl.string(t.ONBOARDING_PROMPT_EXAMPLES_HEADER)}
    </Text>

    <div className={styles.examples}>
      {EXAMPLES.map((example, index) => (
        <Clickable key={index} className={styles.example} onClick={() => onPick(intl.string(example))}>
          <Text variant="body-xs/normal" color="none">
            {intl.string(example)}
          </Text>
        </Clickable>
      ))}
    </div>
  </div>
);
