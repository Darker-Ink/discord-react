import { LoadingDots } from 'discord-mana';
import { renderTypingText, type Typist } from '@/features/composer';
import { AvatarPile } from '@/shared/components/AvatarPile';
import styles from './PostTyping.module.css';

const MAX_AVATARS = 5;
const AVATAR_SIZE = 16;

/** Who is writing in a post, on its card in the forum. */
export const PostTyping = ({ typists }: { typists: Typist[] }) => (
  <div className={styles.typing}>
    <AvatarPile userIds={typists.slice(0, MAX_AVATARS).map(({ userId }) => userId)} size={AVATAR_SIZE} showsUnknown />

    <div className={styles.dots}>
      <LoadingDots dotRadius={2} themed />
    </div>

    <span className={styles.text}>{renderTypingText(typists.map(({ name }) => name))}</span>
  </div>
);
