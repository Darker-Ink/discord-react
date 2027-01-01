import { clsx } from 'clsx';
import { AdvancedScrollerThin, Text } from 'discord-mana';
import { Fragment } from 'react';
import type { LayerPageGroup } from '@/features/settings/lib/layer/types';
import { VerticalTabs } from '@/shared/components/VerticalTabs';
import { LayerSidebarItem } from './LayerSidebarItem';
import styles from './LayerSidebar.module.css';

interface LayerSidebarProps {
  title: string;
  groups: LayerPageGroup[];
  page: string | undefined;
  onPageChange: (page: string) => void;
  className?: string;
}

export const LayerSidebar = ({ title, groups, page, onPageChange, className }: LayerSidebarProps) => {
  return (
    <div className={clsx(styles.region, className)}>
      <AdvancedScrollerThin className={styles.scroller} fade>
        <nav className={styles.sidebar}>
          <VerticalTabs label={title}>
            {groups.map(({ key, label, pages }, index) => (
              <Fragment key={key}>
                {index > 0 && <div className={styles.separator} />}

                {label && (
                  <div className={styles.header}>
                    <Text tag="div" variant="heading-xs/medium" color="text-muted" className={styles.headerText}>
                      {label}
                    </Text>
                  </div>
                )}

                {pages.map((item) => (
                  <LayerSidebarItem
                    key={item.key}
                    page={item}
                    isSelected={item.key === page}
                    onSelect={() => onPageChange(item.key)}
                  />
                ))}
              </Fragment>
            ))}
          </VerticalTabs>
        </nav>
      </AdvancedScrollerThin>
    </div>
  );
};
