import { Clickable, Tooltip, type ClickableProps } from 'discord-mana';
import styles from './ControlButton.module.css';

interface ControlButtonProps extends ClickableProps {
  label: string;
}

/** A small icon in the bar under the text. */
export const ControlButton = ({ label, ...props }: ControlButtonProps) => (
  <Tooltip text={label} ariaHidden>
    <Clickable {...props} className={styles.button} aria-label={label} />
  </Tooltip>
);
