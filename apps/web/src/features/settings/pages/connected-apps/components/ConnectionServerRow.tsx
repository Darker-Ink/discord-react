import { getErrorMessage, type ConnectionServer } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, Button, CONNECTED_ACCOUNT_PLATFORMS, GuildIcon, GuildIconSizes, Text } from 'discord-mana';
import { useState } from 'react';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import styles from './ConnectionServerRow.module.css';

interface ConnectionServerRowProps {
  server: ConnectionServer;
}

/** A server that the account gives access to. */
export const ConnectionServerRow = ({ server: { id, type, account, guild } }: ConnectionServerRowProps) => {
  const isMember = Boolean(useGuild(guild.id));
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string>();

  const join = async () => {
    setIsJoining(true);

    try {
      await client.connections.joinServer(id);
    } catch (reason) {
      setError(getErrorMessage(reason) || intl.string(t.ERROR));
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className={styles.server}>
      <div className={styles.row}>
        <GuildIcon className={styles.icon} guild={guild} size={GuildIconSizes.SMALL} />

        <div className={styles.names}>
          <Text variant="body-md/semibold" color="text-strong">
            {guild.name}
          </Text>

          <Anchor
            href={CONNECTED_ACCOUNT_PLATFORMS[type]?.getPlatformUserUrl?.({ ...account, type, verified: true })}
            target="_blank"
          >
            <Text variant="body-xs/normal" color="text-default">
              {account.name}
            </Text>
          </Anchor>
        </div>

        {!isMember && (
          <Button
            size="sm"
            text={intl.string(isJoining ? t.JOINING_GUILD : t.JOIN_GUILD)}
            disabled={isJoining}
            onClick={() => void join()}
          />
        )}
      </div>

      {error !== undefined && (
        <Text variant="body-xs/normal" color="text-feedback-critical" className={styles.error}>
          {error}
        </Text>
      )}
    </div>
  );
};
