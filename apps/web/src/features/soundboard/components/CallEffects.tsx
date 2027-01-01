import { Emoji, useRenderWindow } from 'discord-mana';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';
import styles from './CallEffects.module.css';

/** The ways that they fly. */
const PATHS = [styles.first, styles.second, styles.third, styles.fourth];

interface FlyingEmoji {
  key: number;
  id: string | null;
  name: string | null;
  animated?: boolean;
  path: string;
}

let lastKey = 0;

/** The emojis that people in a call send, and those of the sounds that they play. They fly up over it. */
export const CallEffects = ({ channelId }: { channelId: string }) => {
  const { document: page } = useRenderWindow();
  const [emojis, setEmojis] = useState<FlyingEmoji[]>([]);

  useEffect(
    () =>
      client.subscribe('VOICE_CHANNEL_EFFECT_SEND', ({ channel_id: id, emoji }) => {
        const isMoving = page.documentElement.classList.contains('full-motion');

        if (id === channelId && emoji && isMoving) {
          lastKey += 1;
          const path = PATHS[Math.floor(Math.random() * PATHS.length)];

          const flying = { ...emoji, key: lastKey, path };

          setEmojis((others) => [...others, flying]);
        }
      }),
    [channelId, page],
  );

  return (
    <div className={styles.effects} aria-hidden>
      {emojis.map(({ key, id, name, animated, path }) => (
        <div
          key={key}
          className={`${styles.emoji} ${path}`}
          onAnimationEnd={() => setEmojis((others) => others.filter((other) => other.key !== key))}
        >
          <Emoji emojiId={id} emojiName={name} animated={animated} />
        </div>
      ))}
    </div>
  );
};
