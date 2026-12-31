import { ChevronLargeRightIcon, Clickable, CompassIcon, Heading, Text, tokens } from 'discord-mana';
import styles from './DiscoverRow.module.css';

export const DiscoverRow = ({ onClick }: { onClick: () => void }) => (
  <Clickable className={styles.row} onClick={onClick}>
    <span className={styles.icon}>
      <CompassIcon color={tokens.colors.WHITE} />
    </span>

    <div className={styles.text}>
      <Heading variant="heading-sm/semibold">Don't have an invite?</Heading>
      <Text variant="body-xs/normal">Check out Discoverable communities in Server Discovery.</Text>
    </div>

    <ChevronLargeRightIcon size="refresh_sm" color={tokens.colors.INTERACTIVE_ICON_DEFAULT} />
  </Clickable>
);
