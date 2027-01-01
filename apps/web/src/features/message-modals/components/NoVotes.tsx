import { Heading, Text } from 'discord-mana';
import noVotes from '@/features/message-modals/assets/no-votes.svg';
import styles from './NoVotes.module.css';

export const NoVotes = () => (
  <div className={styles.empty}>
    <img className={styles.image} src={noVotes} alt="" width={106} height={100} />

    <Heading variant="heading-lg/semibold" color="text-muted">
      Nothing to see here
    </Heading>

    <Text className={styles.note} variant="body-md/normal" color="text-muted">
      There are no votes for this answer
    </Text>
  </div>
);
