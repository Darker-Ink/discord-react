import { intl, t } from '@discord/i18n';
import { CalendarPlusIcon, FileUpIcon, PlusLargeIcon, Text } from 'discord-mana';
import { SCHEDULED_ARTWORK } from '@/shared/lib/artwork';
import { DemoMenu } from './DemoMenu';
import { IntroPage } from './IntroPage';
import styles from './NothingScheduled.module.css';

export const NothingScheduled = () => (
  <IntroPage
    artwork={SCHEDULED_ARTWORK}
    title={intl.string(t.SCHEDULED_MESSAGES_INTRO_TITLE)}
    body={intl.format(t.SCHEDULED_MESSAGES_INTRO_BODY, {})}
  >
    <div className={styles.demo}>
      <DemoMenu
        className={styles.menu}
        items={[
          { icon: FileUpIcon, label: intl.string(t.CHAT_ATTACH_UPLOAD_A_FILE), isHighlighted: false },
          {
            icon: CalendarPlusIcon,
            label: intl.string(t.SCHEDULED_MESSAGES_SCHEDULE_MESSAGE),
            isHighlighted: true,
          },
        ]}
      />

      <div className={styles.input}>
        <div className={styles.plus}>
          <PlusLargeIcon size="custom" width={16} height={16} color="currentColor" />
        </div>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(t.SCHEDULED_MESSAGES_INTRO_DEMO_PLACEHOLDER)}
        </Text>
      </div>
    </div>
  </IntroPage>
);
