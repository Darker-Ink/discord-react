import { Text } from 'discord-mana';
import styles from './NoGroupsToCleanUp.module.css';

export const NoGroupsToCleanUp = () => (
  <div className={styles.empty}>
    <Text variant="body-md/medium">No Group DMs to Clean Up</Text>

    <Text variant="body-sm/medium" color="text-muted">
      Looks like everything is tidy already.
    </Text>
  </div>
);
