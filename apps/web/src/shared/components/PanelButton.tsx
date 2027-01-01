import clsx from 'clsx';
import { Clickable, Tooltip, type ClickableProps, type TooltipProps } from 'discord-mana';
import styles from './PanelButton.module.css';

interface PanelButtonProps extends ClickableProps {
  label: string;

  /** For when it says something else than the label. */
  tooltip?: Pick<TooltipProps, 'text' | 'variant' | 'forceOpen' | 'shouldShow' | '__unsupportedReactNodeAsText'>;
}

/** A button in the user's panel. */
export const PanelButton = ({ label, tooltip, className, ...props }: PanelButtonProps) => (
  <Tooltip text={label} ariaHidden {...tooltip}>
    <Clickable aria-label={label} className={clsx(styles.button, className)} {...props} />
  </Tooltip>
);
