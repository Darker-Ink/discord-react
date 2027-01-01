import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, IconButton, Stack, Text } from 'discord-mana';
import { StackedIcons } from '@/features/settings/components/common/StackedIcons';
import { ServerPicture } from '@/features/settings/components/common/ServerPicture';
import styles from './MoreServersRow.module.css';

const ICON_SIZE = 48;
const MAX_NAMES = 3;

interface MoreServersRowProps {
  /** The ones that aren't shown while it's closed. */
  servers: Guild[];

  isExpanded: boolean;
  onToggle: () => void;
}

const formatNames = (servers: Guild[]) => {
  const names = servers.slice(0, MAX_NAMES).map(({ name }) => name);
  const numServers = servers.length - MAX_NAMES;

  const more = numServers > 0 ? [intl.formatToPlainString(t.ACTIVITY_SHARING_PLUS_MORE_SERVERS, { numServers })] : [];

  return new Intl.ListFormat(intl.currentLocale).format([...names, ...more]);
};

/** Opens the rest of a long list. */
export const MoreServersRow = ({ servers, isExpanded, onToggle }: MoreServersRowProps) => {
  const [first, second] = servers;

  const label = isExpanded
    ? intl.string(t.ACTIVITY_SHARING_SHOW_LESS_SERVERS)
    : intl.formatToPlainString(t.ACTIVITY_SHARING_SHOW_MORE_SERVERS, { count: servers.length });

  return (
    <Stack as="li" direction="horizontal" align="center" gap={16}>
      {!isExpanded && (
        <StackedIcons
          shape="squircle"
          front={<ServerPicture server={first} size={ICON_SIZE} />}
          back={second && <ServerPicture server={second} size={ICON_SIZE} />}
        />
      )}

      <div className={styles.info}>
        <Text variant="body-md/semibold" className={styles.text}>
          {label}
        </Text>

        {!isExpanded && (
          <Text variant="body-sm/normal" color="text-muted" className={styles.text}>
            {formatNames(servers)}
          </Text>
        )}
      </div>

      <IconButton
        variant="secondary"
        size="md"
        icon={isExpanded ? ChevronSmallUpIcon : ChevronSmallDownIcon}
        aria-label={label}
        aria-expanded={isExpanded}
        onClick={onToggle}
      />
    </Stack>
  );
};
