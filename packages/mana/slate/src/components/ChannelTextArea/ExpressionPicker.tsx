import { useState, type PointerEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { Clickable, PopoutDialog } from '@discord-mana/components';
import { clearPersistedSearch } from '@discord-mana/messages';
import type { ChatInputType } from '../../chatInputTypes';
import { useChatInputI18n } from '../../i18n/chatInputI18n';
import styles from './ExpressionPicker.module.css';

export type ExpressionPickerView = 'gif' | 'sticker' | 'emoji';

/** In pixels. */
export const MIN_EXPRESSION_PICKER_WIDTH = 498;

interface TabProps {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}

const Tab = ({ label, isSelected, onClick }: TabProps) => (
  <Clickable
    role="tab"
    aria-selected={isSelected}
    className={clsx(styles.tab, isSelected && styles.selectedTab)}
    onClick={onClick}
  >
    {label}
  </Clickable>
);

const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
  // The search keeps the focus.
  event.preventDefault();
  event.currentTarget.setPointerCapture(event.pointerId);
};

export interface ExpressionPickerProps {
  type: ChatInputType;
  view: ExpressionPickerView;
  onViewChange: (view: ExpressionPickerView) => void;
  hasGifs: boolean;
  hasStickers: boolean;

  /** In pixels. */
  width: number;

  /** The user dragged the edge. */
  onWidthChange?: (width: number) => void;

  /** What the view shows. */
  children: ReactNode;
}

/** The picker over the chat input, with a tab for everything that the input takes. */
export const ExpressionPicker = ({
  type,
  view,
  onViewChange,
  hasGifs,
  hasStickers,
  width,
  onWidthChange,
  children,
}: ExpressionPickerProps) => {
  const text = useChatInputI18n();

  // The tabs share a search, until the picker closes.
  useState(clearPersistedSearch);

  const hasTabs = type.expressionPicker?.onlyEmojis !== true && (hasGifs || hasStickers);

  const handlePointerMove = ({ currentTarget, pointerId, clientX }: PointerEvent<HTMLElement>) => {
    if (currentTarget.hasPointerCapture(pointerId))
      onWidthChange?.(currentTarget.parentElement!.getBoundingClientRect().right - clientX);
  };

  const renderTab = (tab: ExpressionPickerView, label: string) => (
    <Tab label={label} isSelected={view === tab} onClick={() => onViewChange(tab)} />
  );

  return (
    <PopoutDialog
      className={clsx(styles.picker, !hasTabs && styles.onlyEmojis)}
      style={{ width }}
      aria-label={text.EXPRESSION_PICKER}
    >
      {onWidthChange != null && (
        <div className={styles.resizer} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} />
      )}

      {hasTabs && (
        <div className={styles.tabs} role="tablist" aria-label={text.EXPRESSION_PICKER_CATEGORIES_A11Y_LABEL}>
          {hasGifs && renderTab('gif', text.EXPRESSION_PICKER_GIF)}
          {hasStickers && renderTab('sticker', text.EXPRESSION_PICKER_STICKER)}
          {renderTab('emoji', text.EXPRESSION_PICKER_EMOJI)}
        </div>
      )}

      {children}
    </PopoutDialog>
  );
};

ExpressionPicker.displayName = 'ExpressionPicker';
