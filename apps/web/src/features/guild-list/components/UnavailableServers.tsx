import { CircleErrorIcon } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { ListItem } from './ListItem';
import styles from './UnavailableServers.module.css';

/** Servers that are down can't be opened, so they aren't in the list. */
export const UnavailableServers = () => {
  const count = useClientStore('guilds', ({ unavailableIds }) => unavailableIds.length);

  if (count === 0) {
    return null;
  }

  const subject = count === 1 ? '1 other server is' : `${count} other servers are`;
  const text = `${subject} unavailable due to a temporary outage.`;

  return (
    <ListItem id="unavailable" tooltip={text}>
      <div role="img" aria-label={text} className={styles.icon}>
        <CircleErrorIcon color="currentColor" />
      </div>
    </ListItem>
  );
};
