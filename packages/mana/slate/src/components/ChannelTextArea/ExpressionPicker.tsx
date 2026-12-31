import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Clickable, PopoutDialog } from '@discord-mana/components';
import type { ChatInputType } from '../../chatInputTypes';
import styles from './ExpressionPicker.module.css';

interface TabProps {
  label: string;
  isSelected?: boolean;
  onClick?: () => void;
}

const Tab = ({ label, isSelected = false, onClick }: TabProps) => (
  <Clickable
    role="tab"
    aria-selected={isSelected}
    className={clsx(styles.tab, isSelected && styles.selectedTab)}
    onClick={onClick}
  >
    {label}
  </Clickable>
);

export interface ExpressionPickerProps {
  type: ChatInputType;
  onGifClick?: () => void;
  onStickerClick?: () => void;
  /** An `EmojiPicker` with `hasTabWrapper`. */
  children: ReactNode;
}

/** The picker over the chat input: the emojis, and tabs for what else the input takes. */
export const ExpressionPicker = ({ type, onGifClick, onStickerClick, children }: ExpressionPickerProps) => {
  const hasGifs = type.gifs?.button != null;
  const hasStickers = type.stickers?.button != null;
  const hasTabs = hasGifs || hasStickers;

  return (
    <PopoutDialog className={clsx(styles.picker, !hasTabs && styles.onlyEmojis)} aria-label="Expression Picker">
      {hasTabs && (
        <div className={styles.tabs} role="tablist" aria-label="Expression Picker Categories">
          {hasGifs && <Tab label="GIFs" onClick={onGifClick} />}
          {hasStickers && <Tab label="Stickers" onClick={onStickerClick} />}
          <Tab label="Emoji" isSelected />
        </div>
      )}

      {children}
    </PopoutDialog>
  );
};

ExpressionPicker.displayName = 'ExpressionPicker';
