import clsx from 'clsx';
import { Text, Tooltip } from 'discord-mana';
import styles from './ChannelRow.module.css';

interface ChannelNameProps {
  name: string;

  /** Threads are smaller. */
  isThread?: boolean;
}

/** Shows the whole name in a tooltip when it doesn't fit. */
export const ChannelName = ({ name, isThread = false }: ChannelNameProps) => {
  const variant = isThread ? 'body-sm/medium' : 'body-md/medium';

  return (
    <Tooltip
      delay={500}
      overflowOnly
      ariaHidden
      __unsupportedReactNodeAsText={
        <Text className={styles.wholeName} variant={variant}>
          {name}
        </Text>
      }
    >
      <Text tag="span" className={clsx(styles.name, isThread && styles.threadName)} variant={variant} color="none">
        {name}
      </Text>
    </Tooltip>
  );
};
