import { intl, t } from '@discord/i18n';
import { ClydeIcon } from 'discord-mana';
import { useAppIcon } from '@/features/app-icons/hooks/useAppIcon';
import { DEFAULT_ICON_ID } from '@/features/app-icons/lib/icons';
import styles from './HomeIcon.module.css';

/** At the top of the server list. */
export const HomeIcon = () => {
  const { id, source } = useAppIcon();

  if (id === DEFAULT_ICON_ID) {
    return <ClydeIcon size="md" color="currentColor" />;
  }

  return (
    <img
      src={source}
      width={48}
      alt={intl.string(t.SETTINGS_CUSTOM_APP_ICONS)}
      draggable={false}
      className={styles.icon}
    />
  );
};
