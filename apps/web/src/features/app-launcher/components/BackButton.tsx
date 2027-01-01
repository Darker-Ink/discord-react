import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ArrowLargeLeftIcon, Clickable, tokens } from 'discord-mana';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import styles from './BackButton.module.css';

export const BackButton = ({ className }: { className?: string }) => {
  const { goBack } = useLauncher();

  return (
    <Clickable
      className={clsx(styles.button, className)}
      aria-label={intl.string(t.BACK_ACCESSIBILITY_HINT)}
      onClick={goBack}
    >
      <ArrowLargeLeftIcon size="sm" color={tokens.colors.INTERACTIVE_TEXT_ACTIVE} />
    </Clickable>
  );
};
