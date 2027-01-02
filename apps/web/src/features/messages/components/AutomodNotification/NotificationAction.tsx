import { TextButton } from 'discord-mana';
import type { MouseEvent, ReactNode } from 'react';
import styles from './NotificationAction.module.css';

interface NotificationActionProps {
  icon?: ReactNode;
  text: string;
  onClick: (event: MouseEvent<HTMLElement>) => void;
}

export const NotificationAction = ({ icon, text, onClick }: NotificationActionProps) => (
  <div className={styles.action}>
    {icon}
    <TextButton variant="primary" textVariant="body-xs/medium" text={text} onClick={onClick} />
  </div>
);
