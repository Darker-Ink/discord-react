import type { ProfileWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, type ReactNode } from 'react';
import { SortableItem, type Sortable } from '@/shared/components/Sortable';
import styles from './EditableWidget.module.css';
import { WidgetHandle } from './WidgetHandle';

interface EditableWidgetProps {
  widget: ProfileWidget;
  title: string;
  index: number;
  sortable: Sortable;
  children: ReactNode;
}

/** A widget of the user with a handle next to it. */
export const EditableWidget = ({ widget, title, index, sortable, children }: EditableWidgetProps) => {
  const widgetRef = useRef<HTMLDivElement>(null);

  return (
    <SortableItem
      sortable={sortable}
      index={index}
      isVertical
      hasOwnSource
      className={styles.widget}
      aria-label={intl.formatToPlainString(t.WIDGETS_DROP_TARGET_A11Y_LABEL, { positionNumber: index + 1 })}
    >
      <div className={styles.handle}>
        <WidgetHandle widget={widget} title={title} index={index} sortable={sortable} widgetRef={widgetRef} />
      </div>

      <div ref={widgetRef}>{children}</div>
    </SortableItem>
  );
};
