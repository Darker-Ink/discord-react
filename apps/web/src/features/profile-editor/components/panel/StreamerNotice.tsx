import { intl, t } from '@discord/i18n';
import { streamerMode } from '@discord/settings';
import { Button, Text } from 'discord-mana';
import styles from './StreamerNotice.module.css';

/** In place of the styles, because others could see them on the stream. */
export const StreamerNotice = () => (
  <div className={styles.notice}>
    <Text variant="body-sm/medium" color="text-strong">
      {intl.string(t.USER_PROFILE_STREAMER_MODE_TAKEOVER_HEADING)}
    </Text>

    <Button
      fullWidth
      variant="secondary"
      size="md"
      text={intl.string(t.DISABLE)}
      onClick={() => streamerMode.set('isOn', false)}
    />
  </div>
);
