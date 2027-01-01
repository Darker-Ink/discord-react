import { intl, t } from '@discord-react/intl';
import {
  AccessibilityPreferencesContext,
  Heading,
  HeadingLevel,
  HiddenVisually,
  LayerModal,
  type ModalRenderProps,
} from 'discord-mana';
import { useCallback, useContext, useEffect, useEffectEvent, useLayoutEffect, useMemo } from 'react';
import { useSidebarTheme } from '@/features/themes';
import { UnsavedChangesContext, useUnsavedChanges } from '@/shared/components/UnsavedChanges';
import { useSettingsTree } from '@/features/settings/hooks/useSettingsTree';
import { useWindowState } from '@/features/settings/hooks/useWindowState';
import { DirectoryContext } from '@/features/settings/lib/directoryContext';
import { navigate, setWindowControls } from '@/features/settings/lib/navigation/navigate';
import { resetScrollers } from '@/features/settings/lib/navigation/scrollers';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';
import type { PageNode, RootNode } from '@/features/settings/lib/nodes/types';
import { Sidebar } from '@/features/settings/components/sidebar/Sidebar';
import { NodeTitle } from '@/features/settings/components/common/NodeTitle';
import { PageArea } from './PageArea';
import styles from './SettingsWindow.module.css';

interface SettingsWindowProps extends ModalRenderProps {
  /** It can't change while the window is open. */
  root: RootNode;

  /** The setting to open. */
  target: string;
}

export const SettingsWindow = ({ root, target, transitionState, onClose }: SettingsWindowProps) => {
  const query = useWindowState((state) => state.query);
  const pageKey = useWindowState((state) => state.page);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const sidebarTheme = useSidebarTheme();

  const { root: foundRoot, foundDirectory, directory } = useSettingsTree(root, query);
  const { ref, tryToLeave, context } = useUnsavedChanges();

  const page = useMemo(() => {
    const found = pageKey && (foundDirectory.get(pageKey) ?? directory.get(pageKey));

    return found ? (found.node as PageNode) : undefined;
  }, [pageKey, foundDirectory, directory]);

  const close = useCallback(() => tryToLeave(() => void onClose()), [tryToLeave, onClose]);

  useLayoutEffect(() => {
    setWindowControls({
      directory,
      prefersReducedMotion: reducedMotion.enabled,

      leave: (key, go) => {
        if (!foundDirectory.has(key)) {
          windowStore.setState({ query: '' });
        }

        tryToLeave(go);
      },

      close,
    });
  }, [directory, foundDirectory, reducedMotion.enabled, tryToLeave, close]);

  const openFirst = useEffectEvent(() => {
    // A new language makes the window again, and then it stays where it was.
    const wanted = windowStore.getState().page ?? target;
    const firstPage = [...directory.values()].find(({ node }) => node.kind === 'page');

    navigate(directory.has(wanted) ? wanted : (firstPage?.node.key ?? wanted), { isPageAnimated: false });
  });

  useEffect(() => {
    openFirst();

    return () => {
      setWindowControls(null);
      resetScrollers();
    };
  }, []);

  return (
    <div ref={ref}>
      <LayerModal transitionState={transitionState} frameTheme={sidebarTheme} onClose={close}>
        <DirectoryContext value={directory}>
          <UnsavedChangesContext value={context}>
            <div className={styles.window}>
              <HiddenVisually>
                <Heading variant="body-sm/semibold">
                  {page ? <NodeTitle key={page.key} node={page} /> : intl.string(t.SETTINGS)}
                </Heading>
              </HiddenVisually>

              <HeadingLevel>
                <Sidebar root={foundRoot} />
                <PageArea page={page} onClose={close} />
              </HeadingLevel>
            </div>
          </UnsavedChangesContext>
        </DirectoryContext>
      </LayerModal>
    </div>
  );
};
