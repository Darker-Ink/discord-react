import type { ReactNode, RefObject } from 'react';
import {
  EmojiPicker,
  Popout,
  type EmojiPickerProps,
  type EmojiPickerSelectedEmoji,
  type PopoutProps,
  type PopoutTriggerProps,
  type PopoutTriggerState,
} from 'discord-mana';

export type EmojiPickerOptions = Pick<
  EmojiPickerProps,
  | 'pickerIntention'
  | 'guildId'
  | 'guilds'
  | 'frequentlyUsedEmojis'
  | 'favoriteEmojis'
  | 'onToggleFavorite'
  | 'renderEmojiMenu'
  | 'collapsedSections'
  | 'onCollapsedSectionsChange'
  | 'showOnlyUnicode'
  | 'diversitySurrogate'
  | 'defaultDiversitySurrogate'
  | 'onDiversitySurrogateChange'
  | 'onAddEmoji'
>;

export interface EmojiPopoutProps
  extends EmojiPickerOptions, Pick<PopoutProps, 'position' | 'align' | 'shouldShow' | 'onRequestClose'> {
  targetRef: RefObject<HTMLElement | null>;
  onSelect: (emoji: EmojiPickerSelectedEmoji) => void;

  /** The trigger. Leave it out when `shouldShow` opens the picker. */
  children?: (props: PopoutTriggerProps, state: PopoutTriggerState) => ReactNode;
}

/** Opens the emoji picker from any trigger, like a button with text. */
export const EmojiPopout = ({
  targetRef,
  onSelect,
  position,
  align,
  shouldShow,
  onRequestClose,
  children = () => null,
  ...picker
}: EmojiPopoutProps) => (
  <Popout
    targetElementRef={targetRef}
    position={position}
    align={align}
    shouldShow={shouldShow}
    onRequestClose={onRequestClose}
    animation={Popout.Animation.NONE}
    renderPopout={({ closePopout }) => (
      <EmojiPicker {...picker} closePopout={closePopout} onSelectEmoji={({ emoji }) => onSelect(emoji)} />
    )}
  >
    {children}
  </Popout>
);
