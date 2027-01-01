import { intl, t } from '@discord/i18n';
import type { ProfileTab } from '@/features/settings/pages/profiles/lib/profileStore';
import { BrandTabs } from '@/shared/components/BrandTabs';
import styles from './ProfileTabs.module.css';

interface ProfileTabsProps {
  selected: ProfileTab;
  onSelect: (tab: ProfileTab) => void;
}

export const ProfileTabs = (props: ProfileTabsProps) => (
  <BrandTabs
    {...props}
    className={styles.tabs}
    tabs={[
      { id: 'main', label: intl.string(t.MAIN_PROFILE) },
      { id: 'servers', label: intl.string(t.EDIT_PROFILE_CATEGORY_GUILD_IDENTITY) },
    ]}
  />
);
