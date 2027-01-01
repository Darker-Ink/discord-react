import { clsx } from 'clsx';
import { AdvancedScrollerAuto, Divider, FocusRingScope, HeadingLevel } from 'discord-mana';
import { Fragment, use, useEffect, useRef } from 'react';
import { SlideIn, UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { PAGE_END_ATTRIBUTE, STICKY_HEADER_ATTRIBUTE } from '@/features/settings/lib/navigation/attributes';
import { setPageScroller } from '@/features/settings/lib/navigation/scrollers';
import type { PageNode, UnsavedChanges } from '@/features/settings/lib/nodes/types';
import { renderNode } from './NodeView';
import styles from './PageView.module.css';

interface UnsavedChangesAreaProps {
  unsavedChanges: UnsavedChanges;
}

const UnsavedChangesArea = ({ unsavedChanges: { useHasChanges, Bar } }: UnsavedChangesAreaProps) => {
  const isChanged = useHasChanges();
  const { setHasChanges } = use(UnsavedChangesContext);

  useEffect(() => {
    setHasChanges(isChanged);
  }, [isChanged, setHasChanges]);

  useEffect(() => () => setHasChanges(false), [setHasChanges]);

  return (
    <SlideIn isShown={isChanged} className={styles.bar}>
      <Bar />
    </SlideIn>
  );
};

interface PageViewProps {
  node: PageNode;
}

const PageContent = ({ node: { items, header, unsavedChanges } }: PageViewProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <>
      <AdvancedScrollerAuto ref={setPageScroller} className={styles.scroller} scrollbarGutter="both-edges">
        <div ref={ref} className={styles.page}>
          <FocusRingScope containerRef={ref}>
            <div className={styles.categories}>
              {header && (
                <div
                  className={clsx(styles.header, header.isSticky && styles.sticky)}
                  {...{ [STICKY_HEADER_ATTRIBUTE]: header.isSticky || undefined }}
                >
                  <header.Component />
                </div>
              )}

              <HeadingLevel forceLevel={2}>
                {items.map((category, index) => (
                  <Fragment key={category.key}>
                    {index > 0 && <Divider className={styles.divider} />}
                    {renderNode(category)}
                  </Fragment>
                ))}
              </HeadingLevel>
            </div>
          </FocusRingScope>
        </div>

        <div className={styles.end} {...{ [PAGE_END_ATTRIBUTE]: true }} />
      </AdvancedScrollerAuto>

      {unsavedChanges && <UnsavedChangesArea unsavedChanges={unsavedChanges} />}
    </>
  );
};

const noReplacement = () => null;

export const PageView = ({ node }: PageViewProps) => {
  const { onShow, useReplacement = noReplacement } = node;
  const replacement = useReplacement();

  useEffect(() => onShow?.(), [onShow]);

  return replacement ?? <PageContent node={node} />;
};
