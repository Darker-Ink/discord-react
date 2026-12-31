import { Button, Heading, Text } from 'discord-mana';
import picture from '@/features/threads/assets/no-threads.svg';
import styles from './NoThreads.module.css';

export const NoThreads = ({ onCreate }: { onCreate?: () => void }) => (
  <div className={styles.empty}>
    <img className={styles.picture} src={picture} alt="" width={256} height={144} />

    <Heading variant="heading-xl/semibold" className={styles.title}>
      There are no threads.
    </Heading>

    <Text variant="body-md/normal">Stay focused on a conversation with a thread - a temporary text channel.</Text>

    {onCreate && (
      <div className={styles.create}>
        <Button text="Create Thread" onClick={onCreate} />
      </div>
    )}
  </div>
);
