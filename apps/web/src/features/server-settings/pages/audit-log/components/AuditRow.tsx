import { clsx } from 'clsx';
import {
  Clickable,
  ChevronSmallDownIcon,
  ChevronSmallRightIcon,
  formatCalendarTime,
  ListNavigatorItem,
  Text,
} from 'discord-mana';
import { useRef } from 'react';
import type { AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import { hasChanges } from '@/features/server-settings/pages/audit-log/lib/getChanges';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { AuditAvatar } from './AuditAvatar';
import { AuditChanges } from './AuditChanges';
import { AuditIcon } from './AuditIcon';
import { AuditTitle } from './AuditTitle';
import styles from './AuditRow.module.css';

const formatTime = ({ start, end }: AuditEntry) => {
  const [first, last] = [formatCalendarTime(new Date(start)), formatCalendarTime(new Date(end))];

  return first === last ? first : `${first}\u2014${last}`;
};

interface AuditRowProps {
  entry: AuditEntry;
  data: AuditData;
  isOpen: boolean;
  onToggle: (row: HTMLElement) => void;
}

export const AuditRow = ({ entry, data, isOpen, onToggle }: AuditRowProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const canOpen = hasChanges(entry);
  const Chevron = isOpen ? ChevronSmallDownIcon : ChevronSmallRightIcon;

  return (
    <ListNavigatorItem id={entry.id}>
      {(props) => (
        <div ref={rowRef} className={styles.row} data-open={isOpen || undefined}>
          <Clickable
            {...props}
            className={clsx(styles.header, canOpen && styles.openable, isOpen && styles.open)}
            aria-expanded={isOpen}
            onClick={() => canOpen && rowRef.current && onToggle(rowRef.current)}
          >
            <AuditIcon action={entry.action} kind={entry.kind} target={entry.target} />
            <AuditAvatar entry={entry} data={data} />

            <div className={styles.text}>
              <AuditTitle entry={entry} data={data} />

              <Text variant="body-sm/normal" color="text-muted">
                {formatTime(entry)}
              </Text>
            </div>

            {canOpen && (
              <Chevron
                size="custom"
                width={24}
                height={24}
                color="currentColor"
                className={styles.chevron}
                aria-hidden
              />
            )}
          </Clickable>

          {isOpen && <div className={styles.divider} />}
          {isOpen && <AuditChanges entry={entry} data={data} />}
        </div>
      )}
    </ListNavigatorItem>
  );
};
