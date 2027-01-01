import { intl, t } from '@discord/i18n';
import { Button, Heading, InboxIcon, Text } from 'discord-mana';
import { client } from '@/shared/lib/client';
import styles from './Tutorial.module.css';

/** What the list is for, until the user says that they know. */
export const Tutorial = () => (
  <div className={styles.tutorial}>
    <div className={styles.icon}>
      <InboxIcon color="currentColor" />
    </div>

    <div>
      <Heading variant="heading-sm/semibold">{intl.string(t.UNREADS_TUTORIAL_HEADER)}</Heading>

      <Text variant="body-sm/normal" color="text-default">
        {intl.string(t.UNREADS_TUTORIAL_BODY)}
      </Text>

      <div className={styles.button}>
        <Button
          variant="primary"
          size="sm"
          text={intl.string(t.TUTORIAL_CLOSE)}
          onClick={() => client.settings.set('isInboxTutorialRead', true)}
        />
      </div>
    </div>
  </div>
);
