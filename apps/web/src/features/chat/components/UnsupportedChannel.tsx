import { Heading, Text } from 'discord-mana';
import styles from './UnsupportedChannel.module.css';

/** For channels that aren't a chat, like forums. */
export const UnsupportedChannel = () => (
  <div className={styles.notice}>
    <Heading variant="heading-lg/semibold">Not supported yet</Heading>

    <Text variant="body-md/normal" color="text-muted">
      This kind of channel can&apos;t be shown here so far.
    </Text>
  </div>
);
