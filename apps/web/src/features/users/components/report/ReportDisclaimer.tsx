import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import styles from './ReportDisclaimer.module.css';

export const ReportDisclaimer = () => (
  <Text className={styles.disclaimer} variant="body-sm/normal">
    {intl.format(t.MOBILE_REPORTS_SUBMIT_INFO_TEXT, {})}
  </Text>
);
