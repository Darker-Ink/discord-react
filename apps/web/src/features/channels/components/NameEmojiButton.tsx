import { EmojiIntention } from 'discord-mana';
import { EmojiButton } from '@/shared/components/EmojiButton';
import styles from './NameEmojiButton.module.css';

interface NameEmojiButtonProps {
  onSelect: (emoji: string) => void;
  className?: string;
}

/** At the end of the field for a channel's name. */
export const NameEmojiButton = ({ onSelect, className = styles.button }: NameEmojiButtonProps) => (
  <EmojiButton
    className={className}
    pickerIntention={EmojiIntention.NO_CUSTOM_EMOJI}
    showOnlyUnicode
    onSelect={({ name }) => onSelect(name)}
  />
);
