import { intl, t } from '@discord/i18n';
import { CirclePlusIcon, Clickable, Text } from 'discord-mana';
import styles from './AddQuestionButton.module.css';

export const AddQuestionButton = ({ onClick }: { onClick: () => void }) => (
  <Clickable className={styles.button} onClick={onClick}>
    <CirclePlusIcon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />

    <Text variant="body-md/medium" color="text-brand">
      {intl.string(t.ONBOARDING_PROMPT_ADD_PROMPT)}
    </Text>
  </Clickable>
);
