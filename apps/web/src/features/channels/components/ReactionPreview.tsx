import type { APIGuildForumDefaultReactionEmoji } from 'discord-api-types/v10';
import { Emoji, ReactionIcon, Text } from 'discord-mana';
import styles from './ReactionPreview.module.css';

const LINE_WIDTHS = ['100%', '80%', '50%', '60%'];

/** A forum post made of placeholders, to show what its reaction looks like. */
export const ReactionPreview = ({ emoji }: { emoji: APIGuildForumDefaultReactionEmoji | null }) => (
  <div className={styles.post}>
    <div className={styles.content}>
      <div className={styles.lines}>
        {LINE_WIDTHS.map((width) => (
          <div key={width} className={styles.line} style={{ width }} />
        ))}
      </div>

      <div className={styles.media} />
    </div>

    <div className={styles.footer}>
      <div className={styles.reaction}>
        {emoji ? (
          <Emoji className={styles.emoji} emojiId={emoji.emoji_id} emojiName={emoji.emoji_name} />
        ) : (
          <ReactionIcon className={styles.emoji} size="xs" color="currentColor" />
        )}

        <Text variant="body-sm/semibold" color="interactive-text-default">
          17
        </Text>
      </div>

      <div className={styles.time} />
      <div className={styles.dot} />
      <div className={styles.time} />
    </div>
  </div>
);
