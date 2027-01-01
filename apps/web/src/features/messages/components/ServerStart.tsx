import type { Guild } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Heading, Text } from 'discord-mana';
import styles from './ServerStart.module.css';

/** Above the first message of a server's first channel. */
export const ServerStart = ({ guild }: { guild: Guild }) => (
  <div className={styles.start}>
    <Heading variant="heading-xxl/medium" className={styles.name}>
      {intl.format(t.WELCOME_CTA_TITLE, { guildName: guild.name })}
    </Heading>

    <Text variant="body-sm/normal" color="text-default" className={styles.description}>
      {intl.string(t.WELCOME_CTA_SUBTITLE_EXISTING_SERVER)}
    </Text>
  </div>
);
