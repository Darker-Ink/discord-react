import { Heading, PollsIcon, Text, tokens } from 'discord-mana';
import styles from './NoVotes.module.css';

export const NoVotes = () => (
  <div className={styles.empty}>
    <PollsIcon size="custom" width={64} height={64} color={tokens.colors.ICON_MUTED} />

    <div>
      <Heading variant="heading-md/semibold">Nothing to see here</Heading>

      <Text variant="body-md/normal" color="text-muted">
        There are no votes for this answer
      </Text>
    </div>
  </div>
);
