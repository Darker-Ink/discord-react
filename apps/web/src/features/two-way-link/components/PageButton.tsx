import { intl, type t } from '@discord/i18n';
import { Button, WindowLaunchIcon, type ButtonProps } from 'discord-mana';
import styles from './PageButton.module.css';

interface PageButtonProps {
  /** With the icon at the end. */
  message: (typeof t)['RETRY_IN_BROWSER' | 'CONTINUE_TO_BROWSER' | 'TRY_AGAIN_IN_BROWSER'];

  variant?: ButtonProps['variant'];
  onClick: () => void;
}

/** Opens the platform's page in the browser. */
export const PageButton = ({ message, variant, onClick }: PageButtonProps) => (
  <Button
    variant={variant}
    text={intl.format(message, {
      popoutWindowIcon: {},

      popoutWindowIconHook: () => (
        <WindowLaunchIcon key="icon" className={styles.icon} size="xs" color="currentColor" />
      ),
    })}
    fullWidth
    onClick={onClick}
  />
);
