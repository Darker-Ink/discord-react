import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import styles from './NoChannelsScreen.module.css';

/** For a server without a channel that the user can read. */
export const NoChannelsScreen = () => (
  <div className={styles.screen}>
    <div className={styles.note}>
      <Heading variant="heading-lg/semibold" color="text-muted">
        {intl.string(t.CHANNELS_UNAVAILABLE_TITLE)}
      </Heading>

      <Text variant="body-md/normal" color="text-muted">
        {intl.string(t.CHANNELS_UNAVAILABLE_BODY)}
      </Text>
    </div>
  </div>
);
