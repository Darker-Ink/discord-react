import clsx from 'clsx';
import { Clickable, Tooltip, type ClickableProps } from 'discord-mana';
import styles from './PanelButton.module.css';

interface PanelButtonProps extends ClickableProps {
  label: string;
}

/** A button in the user's panel. */
export const PanelButton = ({ label, className, ...props }: PanelButtonProps) => (
  <Tooltip text={label} ariaHidden>
    <Clickable aria-label={label} className={clsx(styles.button, className)} {...props} />
  </Tooltip>
);
