import { clsx } from 'clsx';
import { AdvancedScrollerAuto, FocusRingScope } from 'discord-mana';
import { useRef } from 'react';
import { getTabIds } from '@/features/settings/lib/layer/tabIds';
import type { LayerPage } from '@/features/settings/lib/layer/types';
import { UnsavedChangesArea } from '@/shared/components/UnsavedChanges';
import { LayerCloseButton } from './LayerCloseButton';
import styles from './LayerPageArea.module.css';

interface LayerPageAreaProps {
  page: LayerPage;
  onClose: () => void;
}

export const LayerPageArea = ({ page, onClose }: LayerPageAreaProps) => {
  const { key, Component, layout = 'column', unsavedChanges } = page;
  const ref = useRef<HTMLDivElement>(null);
  const ids = getTabIds(key);

  const closeButton = (
    <LayerCloseButton className={layout === 'custom' ? styles.ownScroller : undefined} onClose={onClose} />
  );

  const content = (
    <div
      ref={ref}
      className={clsx(styles.page, styles[layout])}
      role="tabpanel"
      id={ids.panel}
      aria-labelledby={ids.tab}
      tabIndex={-1}
    >
      <FocusRingScope containerRef={ref}>{Component && <Component />}</FocusRingScope>
    </div>
  );

  return (
    <div className={styles.area}>
      {layout === 'custom' ? (
        <>
          {content}
          {closeButton}
        </>
      ) : (
        <AdvancedScrollerAuto className={styles.scroller}>
          {content}
          {closeButton}
        </AdvancedScrollerAuto>
      )}

      {unsavedChanges && (
        <UnsavedChangesArea
          unsavedChanges={unsavedChanges}
          className={clsx(styles.bar, unsavedChanges.isNarrow && styles.narrow)}
        />
      )}
    </div>
  );
};
