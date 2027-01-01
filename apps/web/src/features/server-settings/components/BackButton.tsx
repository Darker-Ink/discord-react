import { intl, t } from '@discord/i18n';
import { ChevronSmallLeftIcon, Clickable, Text } from 'discord-mana';
import styles from './BackButton.module.css';

interface BackButtonProps {
  /** "Back" without one. */
  label?: string;

  onClick: () => void;
}

/** Above a page that's inside of another one. */
export const BackButton = ({ label, onClick }: BackButtonProps) => (
  <Clickable className={styles.back} onClick={onClick}>
    <ChevronSmallLeftIcon color="currentColor" />

    <Text variant="body-sm/semibold" color="interactive-text-default">
      {label ?? intl.string(t.BACK)}
    </Text>
  </Clickable>
);
