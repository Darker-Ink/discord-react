import { intl, t } from '@discord-react/intl';
import type { ReactNode } from 'react';
import { Heading, Tooltip } from 'discord-mana';
import type { NotificationLevel } from '@/features/guilds/lib/notificationSettings';
import styles from './OverrideTableHeader.module.css';

const LEVEL_NAMES: Record<NotificationLevel, string> = {
  all: 'All',
  mentionsAndUnreads: 'Mentions + Unreads',
  mentions: 'Mentions',
  nothing: 'Nothing',
};

const MUTE_HINT =
  'Muting a server prevents unread indicators and notifications from appearing unless you are mentioned.';

const ColumnTitle = ({ children }: { children: ReactNode }) => (
  <Heading className={styles.title} variant="body-sm/medium" color="text-default">
    {children}
  </Heading>
);

export const OverrideTableHeader = ({ levels }: { levels: NotificationLevel[] }) => (
  <div className={styles.header} role="row">
    <div className={styles.name} role="columnheader">
      <ColumnTitle>{intl.string(t.CHANNEL_OR_CATEGORY)}</ColumnTitle>
    </div>

    {levels.map((level) => (
      <div key={level} className={styles.option} role="columnheader">
        <ColumnTitle>{LEVEL_NAMES[level]}</ColumnTitle>
      </div>
    ))}

    <div className={styles.option} role="columnheader">
      <ColumnTitle>
        <Tooltip text={MUTE_HINT} position="bottom">
          <span>Mute</span>
        </Tooltip>
      </ColumnTitle>
    </div>
  </div>
);
