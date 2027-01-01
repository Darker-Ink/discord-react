import { intl, t } from '@discord-react/intl';
import { clsx } from 'clsx';
import {
  AdvancedScrollerThin,
  Heading,
  HeadingLevel,
  HiddenVisually,
  ListNavigatorContainer,
  ListNavigatorProvider,
  ThemeProvider,
  type AdvancedScrollerHandle,
} from 'discord-mana';
import { useCallback, useId, useState, type UIEvent } from 'react';
import { useSidebarTheme } from '@/features/themes';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { setSidebarScroller } from '@/features/settings/lib/navigation/scrollers';
import type { RootNode, SectionNode } from '@/features/settings/lib/nodes/types';
import { PinnedSection, SidebarSection } from './SidebarSection';
import { NoSearchResults } from './NoSearchResults';
import { SettingsSearch } from './SettingsSearch';
import { SidebarFooter } from './SidebarFooter';
import styles from './Sidebar.module.css';

const SHADOW_START = 12;

interface SidebarProps {
  root: RootNode;
}

export const Sidebar = ({ root }: SidebarProps) => {
  const titleId = useId();
  const theme = useSidebarTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const { navigator, setList } = useScrollerListNavigator<AdvancedScrollerHandle>('settings-sidebar');

  const sections = root.items as SectionNode[];
  const pinned = sections.filter(({ isPinned }) => isPinned);
  const others = sections.filter(({ isPinned }) => !isPinned);

  const setScroller = useCallback(
    (scroller: AdvancedScrollerHandle | null) => {
      setSidebarScroller(scroller);
      setList(scroller);
    },
    [setList],
  );

  return (
    <ThemeProvider theme={theme}>
      {(themeClassName) => (
        <aside className={clsx(styles.sidebar, themeClassName)} aria-labelledby={titleId}>
          <HiddenVisually>
            <Heading variant="body-sm/semibold" id={titleId}>
              {intl.string(t.SETTINGS_SIDEBAR_A11Y_LABEL)}
            </Heading>
          </HiddenVisually>

          <HeadingLevel>
            <div className={clsx(styles.fixed, isScrolled && styles.scrolled)}>
              <div>
                {pinned.map((section) => (
                  <PinnedSection key={section.key} section={section} />
                ))}
              </div>

              <SettingsSearch />
              {others.length === 0 && <NoSearchResults />}
            </div>

            <nav className={styles.navigation} aria-label={intl.string(t.SETTINGS_SIDEBAR_NAV_A11Y_LABEL)}>
              <ListNavigatorProvider navigator={navigator}>
                <ListNavigatorContainer>
                  {({ ref, ...containerProps }) => (
                    <AdvancedScrollerThin
                      fade
                      ref={setScroller}
                      className={styles.scroller}
                      onScroll={(event: UIEvent<HTMLElement>) =>
                        setIsScrolled(event.currentTarget.scrollTop > SHADOW_START)
                      }
                    >
                      <ul
                        {...containerProps}
                        ref={ref as React.RefObject<HTMLUListElement>}
                        className={styles.sections}
                      >
                        {others.map((section) => (
                          <SidebarSection key={section.key} section={section} />
                        ))}
                      </ul>

                      <SidebarFooter />
                    </AdvancedScrollerThin>
                  )}
                </ListNavigatorContainer>
              </ListNavigatorProvider>
            </nav>
          </HeadingLevel>
        </aside>
      )}
    </ThemeProvider>
  );
};
