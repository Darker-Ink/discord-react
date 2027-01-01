import { intl, t } from '@discord-react/intl';
import { Heading, Text } from 'discord-mana';
import styles from './UnsupportedChannel.module.css';

/** For channels that aren't a chat, like forums. */
export const UnsupportedChannel = () => (
  <div className={styles.notice}>
    <Heading variant="heading-lg/semibold">{intl.string(t.UNSUPPORTED_CHANNEL)}</Heading>

    <Text variant="body-md/normal" color="text-muted">
      {intl.string(t.UNSUPPORTED_CHANNEL_DESCRIPTION)}
    </Text>
  </div>
);
