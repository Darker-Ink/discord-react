import { intl, type PlainMessage } from '@discord/i18n';
import { CheckmarkLargeIcon, Clickable, Text } from 'discord-mana';
import styles from './DismissButton.module.css';

interface DismissButtonProps {
  label: PlainMessage;
  onClick: () => void;
}

/** Hides suggestions. */
export const DismissButton = ({ label, onClick }: DismissButtonProps) => (
  <Clickable className={styles.button} onClick={onClick}>
    <CheckmarkLargeIcon size="xxs" color="currentColor" className={styles.icon} />

    <Text className={styles.label} variant="body-xs/medium" color="text-brand">
      {intl.string(label)}
    </Text>
  </Clickable>
);
