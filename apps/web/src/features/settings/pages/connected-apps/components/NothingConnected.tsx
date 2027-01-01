import { Heading, Text } from 'discord-mana';
import styles from './NothingConnected.module.css';

interface NothingConnectedProps {
  title: string;
  description?: string;
}

export const NothingConnected = ({ title, description }: NothingConnectedProps) => (
  <div className={styles.container}>
    <Heading variant="heading-lg/semibold" color="text-muted" className={styles.text}>
      {title}
    </Heading>

    {description && (
      <Text variant="body-md/normal" color="text-muted" className={styles.text}>
        {description}
      </Text>
    )}
  </div>
);
