import { intl, t } from '@discord/i18n';
import { useAppIcon } from '@/features/app-icons/hooks/useAppIcon';
import { DEFAULT_ICON_ID } from '@/features/app-icons/lib/icons';
import { HomeLogo } from '@/shared/components/Brand';
import styles from './HomeIcon.module.css';

/** At the top of the server list. */
export const HomeIcon = () => {
  const { id, source } = useAppIcon();

  if (id === DEFAULT_ICON_ID) {
    return <HomeLogo size="md" color="currentColor" />;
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
