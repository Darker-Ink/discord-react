import { intl, t } from '@discord-react/intl';
import { Clickable, Heading, Text } from 'discord-mana';
import arrow from '@/features/guilds/assets/arrow-right.svg';
import discover from '@/features/guilds/assets/discover.svg';
import styles from './DiscoverRow.module.css';

export const DiscoverRow = ({ onClick }: { onClick: () => void }) => (
  <Clickable className={styles.row} onClick={onClick}>
    <img className={styles.icon} width={40} height={40} src={discover} alt="" />

    <div>
      <Heading className={styles.text} variant="heading-sm/semibold">
        {intl.string(t.DISCOVERY_UPSELL_HEADER)}
      </Heading>

      <Text className={styles.text} variant="body-xs/normal">
        {intl.string(t.DISCOVERY_UPSELL_DESCRIPTION)}
      </Text>
    </div>

    <img className={styles.arrow} src={arrow} alt="" />
  </Clickable>
);
