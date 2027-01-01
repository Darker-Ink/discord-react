import { EmojiIntention } from 'discord-mana';
import { EmojiButton } from '@/shared/components/EmojiButton';
import styles from './NameEmojiButton.module.css';

/** At the end of the field for a channel's name. */
export const NameEmojiButton = ({ onSelect }: { onSelect: (emoji: string) => void }) => (
  <EmojiButton
    className={styles.button}
    pickerIntention={EmojiIntention.NO_CUSTOM_EMOJI}
    showOnlyUnicode
    onSelect={({ name }) => onSelect(name)}
  />
);
