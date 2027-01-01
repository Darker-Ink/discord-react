import { clsx } from 'clsx';
import { CheckmarkLargeIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PreviewItem.module.css';

interface PreviewItemProps {
  icon: ReactNode;
  label: string;
  isPicked: boolean;

  /** With a box to tick at the end. Otherwise what's picked has a mark in the corner. */
  hasBox?: boolean;
}

const Checkmark = () => <CheckmarkLargeIcon className={styles.checkmark} size="md" color="currentColor" />;

/** An answer or a channel in the example pictures. */
export const PreviewItem = ({ icon, label, isPicked, hasBox = false }: PreviewItemProps) => (
  <div className={clsx(styles.item, isPicked && styles.picked, hasBox && styles.withBox)}>
    <div className={hasBox ? styles.channel : styles.answer}>
      {icon}

      <Text variant={hasBox ? 'body-md/medium' : 'body-sm/medium'} color="text-strong">
        {label}
      </Text>
    </div>

    {hasBox && <div className={clsx(styles.box, isPicked && styles.ticked)}>{isPicked && <Checkmark />}</div>}

    {!hasBox && isPicked && (
      <div className={styles.mark}>
        <Checkmark />
      </div>
    )}
  </div>
);
