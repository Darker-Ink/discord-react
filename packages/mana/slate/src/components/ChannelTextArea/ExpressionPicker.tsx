import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Clickable, PopoutDialog } from '@discord-mana/components';
import type { ChatInputType } from '../../chatInputTypes';
import { useChatInputI18n } from '../../i18n/chatInputI18n';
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
  const text = useChatInputI18n();
  const hasGifs = type.gifs?.button != null;
  const hasStickers = type.stickers?.button != null;
  const hasTabs = hasGifs || hasStickers;

  return (
    <PopoutDialog className={clsx(styles.picker, !hasTabs && styles.onlyEmojis)} aria-label={text.EXPRESSION_PICKER}>
      {hasTabs && (
        <div className={styles.tabs} role="tablist" aria-label={text.EXPRESSION_PICKER_CATEGORIES_A11Y_LABEL}>
          {hasGifs && <Tab label={text.EXPRESSION_PICKER_GIF} onClick={onGifClick} />}
          {hasStickers && <Tab label={text.EXPRESSION_PICKER_STICKER} onClick={onStickerClick} />}
          <Tab label={text.EXPRESSION_PICKER_EMOJI} isSelected />
        </div>
      )}

      {children}
    </PopoutDialog>
  );
};

ExpressionPicker.displayName = 'ExpressionPicker';
