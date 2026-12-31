import { Anchor, Text } from 'discord-mana';
import styles from './ReportDisclaimer.module.css';

export const ReportDisclaimer = () => (
  <Text className={styles.disclaimer} variant="body-sm/normal">
    By submitting this report you confirm that it is truthful and made in good faith. Please follow our{' '}
    <Anchor href="https://discord.com/guidelines">Community Guidelines</Anchor> and do not submit false or duplicate
    reports.
  </Text>
);
