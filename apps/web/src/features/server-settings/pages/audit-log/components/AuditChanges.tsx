import type { AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import { getChanges } from '@/features/server-settings/pages/audit-log/lib/getChanges';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { AuditChangeLine } from './AuditChangeLine';
import styles from './AuditChanges.module.css';

/** Everything that was changed, in order. */
export const AuditChanges = ({ entry, data }: { entry: AuditEntry; data: AuditData }) => (
  <div className={styles.changes}>
    {getChanges(entry, data).map((change, index) => (
      // A change can come more than once, and their order never changes.
      <AuditChangeLine key={`${index}:${change.key}`} entry={entry} change={change} number={index + 1} data={data} />
    ))}
  </div>
);
