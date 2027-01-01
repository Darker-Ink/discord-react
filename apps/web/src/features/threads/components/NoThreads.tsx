import { intl, t } from '@discord-react/intl';
import { Button, Heading, Text } from 'discord-mana';
import picture from '@/features/threads/assets/no-threads.svg';
import styles from './NoThreads.module.css';

export const NoThreads = ({ onCreate }: { onCreate?: () => void }) => (
  <div className={styles.empty}>
    <img className={styles.picture} src={picture} alt="" width={256} height={144} />

    <Heading variant="heading-xl/semibold" className={styles.title}>
      {intl.string(t.THREAD_BROWSER_EMPTY_STATE_HEADER)}
    </Heading>

    <Text variant="body-md/normal">{intl.string(t.THREAD_BROWSER_EMPTY_STATE_SUBTEXT_REDESIGN)}</Text>

    {onCreate && (
      <div className={styles.create}>
        <Button text={intl.string(t.CREATE_THREAD)} onClick={onCreate} />
      </div>
    )}
  </div>
);
