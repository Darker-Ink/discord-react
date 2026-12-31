import { Text, Tooltip } from 'discord-mana';
import type { NotificationLevel } from '@/features/guilds/lib/notificationSettings';
import styles from './OverrideRow.module.css';

const LEVEL_NAMES: Record<NotificationLevel, string> = {
  all: 'All',
  mentionsAndUnreads: 'Mentions + Unreads',
  mentions: 'Mentions',
  nothing: 'Nothing',
};

const MUTE_HINT =
  'Muting a server prevents unread indicators and notifications from appearing unless you are mentioned.';

export const OverrideTableHeader = ({ levels }: { levels: NotificationLevel[] }) => (
  <div className={styles.row} role="row">
    <Text role="columnheader" variant="body-sm/medium">
      Channel or Category
    </Text>

    {levels.map((level) => (
      <Text key={level} role="columnheader" className={styles.option} variant="body-sm/medium">
        {LEVEL_NAMES[level]}
      </Text>
    ))}

    <div role="columnheader" className={styles.option}>
      <Tooltip text={MUTE_HINT} position="bottom">
        <Text tag="span" variant="body-sm/medium">
          Mute
        </Text>
      </Tooltip>
    </div>
  </div>
);
