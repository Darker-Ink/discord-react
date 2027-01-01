import { Text } from 'discord-mana';
import { useId, type ReactNode } from 'react';
import { NitroMark } from '@/shared/components/NitroMark';
import styles from './StyleRow.module.css';

interface StyleRowProps {
  title: string;
  description: string;

  /** After the description. */
  action?: ReactNode;

  /** The control. */
  children: ReactNode;
}

export const StyleRow = ({ title, description, action, children }: StyleRowProps) => {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <div className={styles.row} role="group" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <div className={styles.text}>
        <div className={styles.title}>
          <Text id={titleId} variant="body-md/medium" color="text-strong">
            {title}
          </Text>

          <NitroMark size="xs" color="var(--icon-strong)" />
        </div>

        <div>
          <Text id={descriptionId} tag="span" variant="body-sm/normal" color="text-subtle">
            {description}
          </Text>

          {action && <span className={styles.action}>{action}</span>}
        </div>
      </div>

      <div className={styles.control}>{children}</div>
    </div>
  );
};
