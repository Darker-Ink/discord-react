import type { Guild } from '@discord-react/core';
import { Heading, Text } from 'discord-mana';
import styles from './ServerStart.module.css';

/** Above the first message of a server's first channel. */
export const ServerStart = ({ guild }: { guild: Guild }) => (
  <div className={styles.start}>
    <Heading variant="heading-xxl/medium" className={styles.name}>
      Welcome to
      <br />
      {guild.name}
    </Heading>

    <Text variant="body-sm/normal" color="text-default" className={styles.description}>
      This is the beginning of this server.
    </Text>
  </div>
);
