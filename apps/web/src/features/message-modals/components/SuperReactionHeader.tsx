import { Emoji, Text, type APIReactionEmoji } from 'discord-mana';
import { getEmojiLabel } from '@/features/message-modals/lib/reactions';
import styles from './SuperReactionHeader.module.css';

export const SuperReactionHeader = ({ emoji }: { emoji: APIReactionEmoji }) => (
  <div className={styles.header}>
    <Emoji shouldAnimate className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />
    <Text variant="body-md/medium">{getEmojiLabel(emoji)}</Text>
  </div>
);
