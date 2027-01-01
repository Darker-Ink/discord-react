import { Card, CircleCheckIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './TaskRow.module.css';

interface TaskCardProps {
  picture: ReactNode;
  title: string;

  /** Where it is, like "#introductions". */
  subtitle: string;

  isCompleted: boolean;
}

/** How a task looks. What it does is up to what's around it. */
export const TaskCard = ({ picture, title, subtitle, isCompleted }: TaskCardProps) => (
  <Card className={styles.task}>
    {picture}

    <div className={styles.texts}>
      <Text variant="body-md/semibold" color="text-strong">
        {title}
      </Text>

      <Text variant="body-xs/normal" color="text-muted">
        {subtitle}
      </Text>
    </div>

    {isCompleted ? (
      <CircleCheckIcon className={styles.completed} size="md" color="currentColor" secondaryColor="#fff" />
    ) : (
      <div className={styles.circle} />
    )}
  </Card>
);
