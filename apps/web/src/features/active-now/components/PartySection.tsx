import clsx from 'clsx';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { LimitedAvatarPile } from '@/shared/components/AvatarPile';
import styles from './PartySection.module.css';

interface PartySectionProps {
  /** In front of the text, 32 pixels wide. */
  image: ReactNode;
  
title: ReactNode;

  /** Every line under the title. */
  lines?: ReactNode[];

  /** Who takes part, at the end. */
  userIds?: string[];

  /** A large picture under it. */
  children?: ReactNode;
}

const MAX_AVATARS = 3;

/** One thing that people do together: a voice channel, a game or a screen. */
export const PartySection = ({ image, title, lines = [], userIds = [], children }: PartySectionProps) => (
  <section className={styles.section}>
    <div className={clsx(styles.row, lines.filter(Boolean).length > 1 && styles.long)}>
      <div className={styles.image}>{image}</div>

      <div className={styles.text}>
        <Text variant="body-sm/semibold" lineClamp={1}>
          {title}
        </Text>

        {lines.filter(Boolean).map((line, index) => (
          <Text key={index} variant="body-xs/normal" color="text-muted" lineClamp={1}>
            {line}
          </Text>
        ))}
      </div>

      {userIds.length > 0 && (
        <div className={styles.people}>
          <LimitedAvatarPile userIds={userIds} max={MAX_AVATARS} />
        </div>
      )}
    </div>

    {children}
  </section>
);
