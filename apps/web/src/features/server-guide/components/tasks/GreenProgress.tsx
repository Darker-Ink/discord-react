import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ProgressBar } from 'discord-mana';
import styles from './GreenProgress.module.css';

interface GreenProgressProps {
  percent: number;
  className?: string;
}

/** How much of what new members are asked to do is done. */
export const GreenProgress = ({ percent, className }: GreenProgressProps) => (
  <ProgressBar
    className={clsx(styles.bar, className)}
    size="sm"
    value={percent}
    aria-label={intl.string(t.GUILD_ONBOARDING_NEW_MEMBER_PROGRESS_BAR_GET_STARTED)}
  />
);
