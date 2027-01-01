import { intl, t, type PlainMessage } from '@discord-react/intl';
import type { ReactNode } from 'react';
import { Heading, Tooltip } from 'discord-mana';
import type { NotificationLevel } from '@/features/guilds/lib/notificationSettings';
import styles from './OverrideTableHeader.module.css';

const LEVEL_NAMES: Record<NotificationLevel, PlainMessage> = {
  all: t.FORM_LABEL_ALL,
  mentionsAndUnreads: t.FORM_LABEL_MENTIONS_AND_UNREADS,
  mentions: t.FORM_LABEL_MENTIONS,
  nothing: t.FORM_LABEL_NOTHING,
};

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
        <ColumnTitle>{intl.string(LEVEL_NAMES[level])}</ColumnTitle>
      </div>
    ))}

    <div className={styles.option} role="columnheader">
      <ColumnTitle>
        <Tooltip text={intl.string(t.FORM_LABEL_MUTE_SERVER_DESCRIPTION)} position="bottom">
          <span>{intl.string(t.SOUND_MUTE)}</span>
        </Tooltip>
      </ColumnTitle>
    </div>
  </div>
);
