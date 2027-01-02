import { Clickable, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './InfoList.module.css';

export const InfoList = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <Text className={styles.title} variant="body-sm/medium" color="text-muted">
      {title}
    </Text>

    <div className={styles.list}>{children}</div>
  </>
);

interface InfoItemProps {
  label: string;
  onClick?: () => void;
  children?: ReactNode;
}

export const InfoItem = ({ label, onClick, children }: InfoItemProps) => (
  <Clickable className={clsx(styles.item, onClick && styles.openable)} onClick={onClick}>
    <Text variant="body-sm/normal" color="text-default">
      {label}
    </Text>

    {children}
  </Clickable>
);
