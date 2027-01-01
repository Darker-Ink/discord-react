import { intl, t } from '@discord-react/intl';
import { Heading, TextButton } from 'discord-mana';
import { clearRequests } from '@/features/friends/lib/clearRequests';
import type { PeopleSection } from '@/features/friends/lib/sections';
import styles from './SectionTitle.module.css';

/** From this many requests on they can be cleared together. */
const MIN_TO_CLEAR = 5;

export const SectionTitle = ({ id, title, people }: PeopleSection) => (
  <div className={styles.section}>
    <Heading className={styles.title} variant="body-sm/medium" color="none">
      {title}
    </Heading>

    {id === 'received' && people.length >= MIN_TO_CLEAR && (
      <div className={styles.clear}>
        <TextButton
          text={intl.string(t.CLEAR_ALL)}
          textVariant="body-sm/medium"
          onClick={() => void clearRequests.open({ count: people.length })}
        />
      </div>
    )}
  </div>
);
