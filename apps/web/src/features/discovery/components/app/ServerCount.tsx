import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ServerIcon, StackedGuildIcons, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { useMutualServers } from '@/features/discovery/hooks/useMutualServers';
import styles from './ServerCount.module.css';

/** More of the user's servers than this are behind a number. */
const MAX_SERVERS = 3;

interface ServerCountProps {
  app: DirectoryApplication;

  /** In the small cards. */
  isSmall?: boolean;

  /** Around it, when there's something to show. */
  renderAround?: (count: ReactNode) => ReactNode;
}

const getText = (count: number, mutual: number) => {
  const format = new Intl.NumberFormat(intl.currentLocale, { notation: 'compact', compactDisplay: 'short' }).format;
  const others = Math.max(0, count - mutual);

  if (mutual === 0) {
    return intl.formatToPlainString(t.APP_DIRECTORY_GUILD_COUNT, { guildCount: format(count) });
  }

  return others === 0
    ? intl.formatToPlainString(t.APP_DIRECTORY_MUTUAL_GUILD_COUNT, { mutualGuildCount: mutual })
    : intl.formatToPlainString(t.APP_DIRECTORY_GUILD_COUNT_WITH_MUTUALS, {
        mutualGuildCount: mutual,
        nonMutualGuildCount: format(others),
      });
};

/** How many servers an app is in, and which of the user's. */
export const ServerCount = ({ app, isSmall = false, renderAround = (count) => count }: ServerCountProps) => {
  const mutual = useMutualServers(app.id);
  const count = app.directory_entry?.guild_count ?? 0;

  if (count === 0 && mutual.length === 0) {
    return null;
  }

  const more = mutual.slice(MAX_SERVERS - 1).map(({ name }) => name);

  return renderAround(
    <div className={clsx(styles.servers, isSmall && styles.small)}>
      {mutual.length > 0 ? (
        <StackedGuildIcons
          guilds={mutual}
          maxGuilds={MAX_SERVERS}
          size="Smol"
          overflowTooltip={intl.formatToPlainString(t.APP_DIRECTORY_GUILD_COUNT_PLUS_MUTUALS_TOOLTIP, {
            appNames: new Intl.ListFormat(intl.currentLocale).format(more),
          })}
        />
      ) : (
        <ServerIcon size="xs" color="currentColor" />
      )}

      <Text variant={isSmall ? 'body-xs/medium' : 'body-sm/normal'} color="text-default">
        {getText(count, mutual.length)}
      </Text>
    </div>,
  );
};
