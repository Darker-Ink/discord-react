import type { ReactNode } from 'react';
import { Text } from 'discord-mana';
import type { AuditKind } from '@/features/server-settings/pages/audit-log/lib/auditActions';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { AuditIcon } from './AuditIcon';
import styles from './ChangeMark.module.css';

interface ChangeMarkProps {
  entry: AuditEntry;

  /** Shows the icon of the entry, for what was added or removed in it. */
  kind?: AuditKind;

  children: ReactNode;

  /** More about it, under it. */
  details?: ReactNode[];
}

/** One item of a list that was changed. */
export const ChangeMark = ({ entry, kind, children, details = [] }: ChangeMarkProps) => (
  <li>
    <div className={styles.title}>
      {kind && <AuditIcon action={entry.action} kind={kind} target={entry.target} />}
      <Text variant="body-md/normal">{children}</Text>
    </div>

    {details.length > 0 && (
      <div className={styles.details}>
        {details.map((detail, index) => (
          <Text key={index} variant="body-md/normal">
            {detail}
          </Text>
        ))}
      </div>
    )}
  </li>
);
