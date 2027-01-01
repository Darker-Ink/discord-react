import { intl, t } from '@discord/i18n';
import { Clickable, Text } from 'discord-mana';
import styles from './LauncherSectionHeader.module.css';

interface LauncherSectionHeaderProps {
  title: string;

  /** The button shows the rest, or hides it again. Without `onToggle` there's no button. */
  isExpanded?: boolean;

  onToggle?: () => void;
}

export const LauncherSectionHeader = ({ title, isExpanded = false, onToggle }: LauncherSectionHeaderProps) => (
  <div className={styles.header}>
    <Text variant="body-md/medium" color="text-strong">
      {title}
    </Text>

    {onToggle && (
      <Clickable
        className={styles.toggle}
        aria-label={intl.formatToPlainString(t.APP_LAUNCHER_VIEW_MORE_ROW_ARIA_LABEL, { title })}
        onClick={onToggle}
      >
        <Text variant="body-md/medium" color="text-brand">
          {intl.string(isExpanded ? t.APP_LAUNCHER_VIEW_LESS_ROW : t.APP_LAUNCHER_VIEW_MORE_ROW)}
        </Text>
      </Clickable>
    )}
  </div>
);
