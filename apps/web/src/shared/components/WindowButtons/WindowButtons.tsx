import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { WindowButton } from './WindowButton';
import styles from './WindowButtons.module.css';

interface WindowButtonsProps {
  /** For when there's something in front of them. */
  hasDivider?: boolean;

  /** The name of the pop-out window they're in. */
  windowKey?: string;
}

/** The ones of Windows and Linux. Macs have their own, and browsers too. */
export const WindowButtons = ({ hasDivider, windowKey }: WindowButtonsProps) => {
  const { desktop } = window;

  if (!desktop || desktop.platform === 'darwin') {
    return null;
  }

  return (
    <div className={clsx(styles.buttons, hasDivider && styles.withDivider)}>
      <WindowButton label={intl.string(t.TITLE_BAR_MINIMIZE_WINDOW)} onClick={() => desktop.window.minimize(windowKey)}>
        <path fill="currentColor" d="M1 6h10v1H1z" />
      </WindowButton>

      <WindowButton label={intl.string(t.TITLE_BAR_MAXIMIZE_WINDOW)} onClick={() => desktop.window.maximize(windowKey)}>
        <path fill="none" stroke="currentColor" d="M1.5 1.5h9v9h-9z" />
      </WindowButton>

      <WindowButton
        label={intl.string(t.TITLE_BAR_CLOSE_WINDOW)}
        isCritical
        onClick={() => desktop.window.close(windowKey)}
      >
        <path fill="none" stroke="currentColor" strokeWidth={0.815} d="m1.288 1.288 9.424 9.424m0-9.424-9.424 9.424" />
      </WindowButton>
    </div>
  );
};
