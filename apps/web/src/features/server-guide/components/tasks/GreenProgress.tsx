import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ProgressBar, type ProgressBarProps } from 'discord-mana';
import styles from './GreenProgress.module.css';

interface GreenProgressProps {
  percent: number;
  size?: ProgressBarProps['size'];
  className?: string;
}

/** How much of what new members are asked to do is done. */
export const GreenProgress = ({ percent, size = 'sm', className }: GreenProgressProps) => (
  <ProgressBar
    className={clsx(styles.bar, className)}
    size={size}
    value={percent}
    aria-label={intl.string(t.GUILD_ONBOARDING_NEW_MEMBER_PROGRESS_BAR_GET_STARTED)}
  />
);
