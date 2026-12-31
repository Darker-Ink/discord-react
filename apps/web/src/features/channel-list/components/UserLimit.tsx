import clsx from 'clsx';
import { Text, VideoIcon } from 'discord-mana';
import styles from './UserLimit.module.css';

interface UserLimitProps {
  count: number;
  limit: number;

  /** The limit is only there because someone has their video on. */
  isForVideo: boolean;
}

/** From here on they don't fit in the usual width. */
const WIDE = 100;

const format = (value: number) => String(value).padStart(2, '0');

/** How full a voice channel is, like "03 / 25". */
export const UserLimit = ({ count, limit, isForVideo }: UserLimitProps) => (
  <div className={styles.container} aria-hidden>
    <Text
      tag="span"
      className={clsx(styles.count, isForVideo && styles.withIcon, count >= WIDE && styles.wide)}
      variant="body-xs/medium"
      color="text-subtle"
    >
      {isForVideo && <VideoIcon size="xs" color="currentColor" />}
      {format(count)}
    </Text>

    <Text
      tag="span"
      className={clsx(styles.total, limit >= WIDE && styles.wide)}
      variant="body-xs/medium"
      color="text-subtle"
    >
      {format(limit)}
    </Text>
  </div>
);
