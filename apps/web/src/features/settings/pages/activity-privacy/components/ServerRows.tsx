import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import type { ServerList } from '@/features/settings/pages/activity-privacy/hooks/useServerList';
import { MoreServersRow } from './MoreServersRow';
import { ServerRow } from './ServerRow';
import styles from './ServerRows.module.css';

const MAX_ROWS = 10;

interface ServerRowsProps {
  id: string;
  list: ServerList;
}

export const ServerRows = ({ id, list: { servers, query, isSharedWith, setSharedWith } }: ServerRowsProps) => {
  const [isOpen, setOpen] = useState(false);
  const firstNewRow = useRef<HTMLLIElement>(null);
  const wasToggled = useRef(false);

  const isLong = query === '' && servers.length > MAX_ROWS;
  const isExpanded = isOpen && query === '';
  const shown = isLong && !isExpanded ? servers.slice(0, MAX_ROWS) : servers;

  useEffect(() => {
    if (wasToggled.current) {
      wasToggled.current = false;
      firstNewRow.current?.focus();
      firstNewRow.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [isExpanded]);

  const toggle = () => {
    wasToggled.current = !isOpen;
    setOpen(!isOpen);
  };

  return (
    <ul id={id} className={styles.servers} aria-label={intl.string(t.SERVERS)}>
      {servers.length === 0 && (
        <div className={styles.empty}>
          <Text variant="body-lg/medium" className={styles.emptyText}>
            {intl.string(t.NO_RESULTS_FOUND)}
          </Text>
        </div>
      )}

      {shown.map((server, index) => (
        <ServerRow
          key={server.id}
          ref={isLong && isExpanded && index === MAX_ROWS ? firstNewRow : undefined}
          server={server}
          isShared={isSharedWith(server.id)}
          onChange={(isShared) => setSharedWith(server.id, isShared)}
        />
      ))}

      {isLong && <MoreServersRow servers={servers.slice(MAX_ROWS)} isExpanded={isExpanded} onToggle={toggle} />}
    </ul>
  );
};
