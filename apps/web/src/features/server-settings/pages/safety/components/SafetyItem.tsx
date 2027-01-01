import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SafetyItem.module.css';

interface SafetyItemProps {
  title: string;
  description?: ReactNode;

  /** Under the description. */
  children?: ReactNode;

  /** At the end, like a switch. */
  control: ReactNode;
}

export const SafetyItem = ({ title, description, children, control }: SafetyItemProps) => (
  <div className={styles.item}>
    <div className={styles.text}>
      <Heading variant="body-md/semibold" color="text-strong">
        {title}
      </Heading>

      {description && (
        <Text variant="body-sm/medium" color="text-default">
          {description}
        </Text>
      )}

      {children}
    </div>

    <div className={styles.control}>{control}</div>
  </div>
);
