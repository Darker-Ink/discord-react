import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable } from 'discord-mana';
import type { ProfileTab } from '@/features/settings/pages/profiles/lib/profileStore';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import styles from './ProfileTabs.module.css';

const TABS = [
  { id: 'main', label: t.MAIN_PROFILE },
  { id: 'servers', label: t.EDIT_PROFILE_CATEGORY_GUILD_IDENTITY },
] as const;

interface ProfileTabsProps {
  selected: ProfileTab;
  onSelect: (tab: ProfileTab) => void;
}

export const ProfileTabs = ({ selected, onSelect }: ProfileTabsProps) => (
  <div className={styles.tabs} role="tablist" aria-orientation="horizontal" onKeyDown={moveTabFocus}>
    {TABS.map(({ id, label }) => {
      const isSelected = id === selected;

      return (
        <Clickable
          key={id}
          className={clsx(styles.tab, isSelected && styles.selected)}
          role="tab"
          tabIndex={isSelected ? 0 : -1}
          aria-selected={isSelected}
          onClick={() => onSelect(id)}
        >
          {intl.string(label)}
        </Clickable>
      );
    })}
  </div>
);
