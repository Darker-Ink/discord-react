import clsx from 'clsx';
import { Text, Tooltip } from 'discord-mana';
import styles from './ChannelRow.module.css';

interface ChannelNameProps {
  name: string;

  /** Threads are smaller. */
  isThread?: boolean;
}

/** Shows the whole name in a tooltip when it doesn't fit. */
export const ChannelName = ({ name, isThread = false }: ChannelNameProps) => (
  <Tooltip text={name} delay={500} overflowOnly ariaHidden>
    <Text
      tag="span"
      className={clsx(styles.name, isThread && styles.threadName)}
      variant={isThread ? 'body-sm/medium' : 'body-md/medium'}
      color="none"
    >
      {name}
    </Text>
  </Tooltip>
);
