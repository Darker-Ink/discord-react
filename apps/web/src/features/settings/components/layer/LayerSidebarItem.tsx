import { clsx } from 'clsx';
import { Clickable, Text } from 'discord-mana';
import { getTabIds } from '@/features/settings/lib/layer/tabIds';
import type { LayerPage } from '@/features/settings/lib/layer/types';
import styles from './LayerSidebarItem.module.css';

interface LayerSidebarItemProps {
  page: LayerPage;
  isSelected: boolean;
  onSelect: () => void;
}

export const LayerSidebarItem = ({
  page: { key, label, icon: Icon, badge, isDestructive, Component, onClick },
  isSelected,
  onSelect,
}: LayerSidebarItemProps) => {
  const ids = getTabIds(key);

  const tabProps = {
    role: 'tab',
    id: ids.tab,
    'aria-selected': isSelected,
    'aria-controls': isSelected ? ids.panel : undefined,
    tabIndex: isSelected ? 0 : -1,
  } as const;

  return (
    <Clickable
      {...(Component ? tabProps : { role: 'button' })}
      aria-label={label}
      className={clsx(styles.item, isSelected && styles.selected, isDestructive && styles.destructive)}
      onClick={onClick ?? onSelect}
    >
      <Text tag="div" variant="body-md/medium" color="none" className={styles.content}>
        {Icon && <Icon size="refresh_sm" color="currentColor" className={styles.icon} aria-hidden />}
        <span className={styles.label}>{label}</span>
        {badge}
      </Text>
    </Clickable>
  );
};
