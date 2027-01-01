import { clsx } from 'clsx';
import { Clickable, Text, tokens, type ListItemProps } from 'discord-mana';
import { useWindowState } from '@/features/settings/hooks/useWindowState';
import { useDirectory } from '@/features/settings/lib/directoryContext';
import { SIDEBAR_PAGE_ATTRIBUTE } from '@/features/settings/lib/navigation/attributes';
import { navigate } from '@/features/settings/lib/navigation/navigate';
import { isInSidebar } from '@/features/settings/lib/nodes/children';
import type { PageNode } from '@/features/settings/lib/nodes/types';
import { PageCategories } from './PageCategories';
import styles from './SidebarItem.module.css';

const noBadge = () => null;

interface SidebarItemProps {
  page: PageNode;

  /** For moving through the list with the keyboard. */
  itemProps?: ListItemProps;
}

export const SidebarItem = ({ page, itemProps }: SidebarItemProps) => {
  const { key, icon: Icon, isDestructive, onSelect, SidebarContent, useSidebarBadge = noBadge } = page;
  const openPage = useWindowState((state) => state.page);
  const isOpen = openPage === key;

  // Also when a page nested in this one is open.
  const isActive = useDirectory().get(openPage ?? '')?.place.mainPage?.key === key;
  const badge = useSidebarBadge(isActive);

  const title = page.useTitle();
  const listed = page.items.filter(isInSidebar);
  const categories = listed.length > 1 ? listed : undefined;

  const open = () => navigate(isOpen && categories ? categories[0].key : key, { isSidebarAnimated: true });

  return (
    <li className={styles.container} {...{ [SIDEBAR_PAGE_ATTRIBUTE]: onSelect ? undefined : key }}>
      <Clickable
        {...itemProps}
        role="link"
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={categories ? isActive : undefined}
        className={clsx(styles.item, isActive && styles.active, isDestructive && styles.destructive)}
        onClick={onSelect ?? open}
      >
        {SidebarContent ? (
          <SidebarContent />
        ) : (
          <div className={styles.content}>
            {Icon && (
              <Icon
                color={isDestructive ? tokens.colors.ICON_FEEDBACK_CRITICAL : 'currentColor'}
                size="refresh_sm"
                className={styles.icon}
              />
            )}

            <Text variant="body-md/medium" color={isDestructive ? 'text-feedback-critical' : 'currentColor'}>
              {title}
            </Text>
          </div>
        )}

        {badge}
      </Clickable>

      {categories && openPage !== undefined && (
        <PageCategories categories={categories} isActive={isActive} isPageOpen={isOpen} />
      )}
    </li>
  );
};
