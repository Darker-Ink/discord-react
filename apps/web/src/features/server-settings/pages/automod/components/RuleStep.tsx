import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './RuleStep.module.css';

interface RuleStepProps {
  number: number;
  title: string;
  children?: ReactNode;
}

export const RuleStep = ({ number, title, children }: RuleStepProps) => (
  <div className={styles.step}>
    <Text className={styles.number} variant="body-sm/semibold">
      {number}
    </Text>

    <div className={styles.box}>
      <Text className={styles.title} variant="body-sm/normal">
        {title}
      </Text>

      {children && <div className={styles.content}>{children}</div>}
    </div>
  </div>
);
