import { intl, t } from '@discord-react/intl';
import { Heading } from 'discord-mana';
import styles from './RequestListTitle.module.css';

export const RequestListTitle = ({ count, isSpam }: { count: number; isSpam: boolean }) => (
  <Heading className={styles.title} variant="body-sm/medium" color="none">
    {isSpam
      ? intl.format(t.MESSAGE_REQUESTS_SPAM_HEADER, { count })
      : intl.formatToPlainString(t.MESSAGE_REQUESTS_PAGE_TITLE_WITH_COUNT, { count })}
  </Heading>
);
