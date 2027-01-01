import { intl, t } from '@discord-react/intl';
import { CircleErrorIcon } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { ListItem } from './ListItem';
import styles from './UnavailableServers.module.css';

/** Servers that were down from the start aren't in the list, because nothing is known of them. */
export const UnavailableServers = () => {
  const count = useClientStore('guilds', ({ guilds, unavailableIds }) => {
    return unavailableIds.filter((id) => !guilds[id]).length;
  });

  if (count === 0) {
    return null;
  }

  return (
    <ListItem id="unavailable" tooltip={intl.format(t.PARTIAL_OUTAGE, { count })}>
      <div role="img" aria-label={intl.formatToPlainString(t.PARTIAL_OUTAGE_A11Y, { count })} className={styles.icon}>
        <CircleErrorIcon color="currentColor" />
      </div>
    </ListItem>
  );
};
