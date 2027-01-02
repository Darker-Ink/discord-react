import type { Server } from '@discord/core';
import { Text } from 'discord-mana';
import styles from './FoundServer.module.css';

/** What answered, so that people see where they're about to log in. */
export const FoundServer = ({ server: { name, endpoints } }: { server: Server }) => {
  const hosts = new Set([endpoints.api, endpoints.gateway, endpoints.cdn].map((address) => new URL(address).host));

  return (
    <div className={styles.server}>
      <Text variant="body-md/semibold" color="text-strong">
        {name}
      </Text>

      {[...hosts].map((host) => (
        <Text key={host} variant="body-sm/normal" color="text-default">
          {host}
        </Text>
      ))}
    </div>
  );
};
