import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Text } from 'discord-mana';
import styles from './JumpButton.module.css';

interface JumpButtonProps {
  /** Where it is, and when it shows. */
  className: string;

  onClick: () => void;
}

/** Goes to where a message was written. It floats over the message. */
export const JumpButton = ({ className, onClick }: JumpButtonProps) => (
  <Clickable className={clsx(styles.jumpButton, className)} onClick={onClick}>
    <Text variant="body-xs/medium" color="currentColor">
      {intl.string(t.JUMP)}
    </Text>
  </Clickable>
);
