import { ThemeProvider } from 'discord-mana';
import { useCallback, useEffect } from 'react';
import { setCloseRequest } from '@/features/settings/lib/layer/layers';
import type { LayerPageGroup } from '@/features/settings/lib/layer/types';
import { useSidebarTheme } from '@/features/themes';
import { UnsavedChangesContext, useUnsavedChanges } from '@/shared/components/UnsavedChanges';
import { LayerPageArea } from './LayerPageArea';
import { LayerSidebar } from './LayerSidebar';
import styles from './SettingsLayer.module.css';

interface SettingsLayerProps {
  title: string;
  groups: LayerPageGroup[];

  /** The key of a page. The first one shows when it's not in the groups. */
  page: string;

  onPageChange: (page: string) => void;
  onClose: () => void;
}

/** Settings that cover the whole app, with a list of pages on the left. For what's opened with `openLayer`. */
export const SettingsLayer = ({ title, groups, page: pageKey, onPageChange, onClose }: SettingsLayerProps) => {
  const sidebarTheme = useSidebarTheme();
  const { ref, tryToLeave, context } = useUnsavedChanges();

  const pages = groups.flatMap((group) => group.pages).filter(({ Component }) => Component);
  const page = pages.find(({ key }) => key === pageKey) ?? pages[0];

  const changePage = (key: string) => {
    const leave = page?.unsavedChanges?.onLeave ?? tryToLeave;

    leave(() => onPageChange(key));
  };

  const close = useCallback(() => tryToLeave(onClose), [tryToLeave, onClose]);

  useEffect(() => setCloseRequest(close), [close]);

  return (
    <UnsavedChangesContext value={context}>
      <div ref={ref} className={styles.layer}>
        <ThemeProvider theme={sidebarTheme}>
          {(themeClassName) => (
            <LayerSidebar
              className={themeClassName}
              title={title}
              groups={groups}
              page={page?.key}
              onPageChange={changePage}
            />
          )}
        </ThemeProvider>

        {page && <LayerPageArea key={page.key} page={page} onClose={close} />}
      </div>
    </UnsavedChangesContext>
  );
};
