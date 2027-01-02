import { intl, t, type PlainMessage } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Heading, ServerIcon, Text, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import { useLocation } from 'wouter';
import { resetServerDiscovery } from '@/features/discovery/lib/serverLists';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import { DISCOVERY_SERVERS_PATH } from '@/shared/lib/routes';
import styles from './DiscoverySidebar.module.css';

interface DiscoveryPage {
  path: string;
  title: PlainMessage;
  icon: ComponentType<IconProps<'color'>>;

  /** When it's open already. */
  reset: () => void;
}

const PAGES: DiscoveryPage[] = [
  {
    path: DISCOVERY_SERVERS_PATH,
    title: t.GLOBAL_DISCOVERY_SERVERS_TITLE,
    icon: ServerIcon,
    reset: resetServerDiscovery,
  },
];

/** What there is to discover. It's where the channels are otherwise. */
export const DiscoverySidebar = () => {
  const [location, navigate] = useLocation();

  return (
    <div className={styles.sidebar}>
      <header className={styles.header}>
        <Heading variant="body-lg/semibold">{intl.string(t.DISCOVER)}</Heading>
      </header>

      <nav
        className={styles.pages}
        role="tablist"
        aria-orientation="vertical"
        onKeyDown={(event) => moveTabFocus(event, 'vertical')}
      >
        {PAGES.map(({ path, title, icon: Icon, reset }) => {
          const isSelected = location.startsWith(path);

          return (
            <Clickable
              key={path}
              className={clsx(styles.page, isSelected && styles.selected)}
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => (isSelected ? reset() : navigate(path))}
            >
              <Icon color="currentColor" />

              <Text variant="body-md/medium" color="none">
                {intl.string(title)}
              </Text>
            </Clickable>
          );
        })}
      </nav>
    </div>
  );
};
