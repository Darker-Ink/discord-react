import { intl, t } from '@discord-react/intl';
import { CircleQuestionIcon, InboxIcon } from 'discord-mana';
import { TitleBarButton } from './TitleBarButton';
import styles from './TitleBar.module.css';

/** They don't do anything yet. */
export const TitleBarButtons = () => (
  <div className={styles.buttons}>
    <TitleBarButton icon={InboxIcon} label={intl.string(t.INBOX)} />
    <TitleBarButton icon={CircleQuestionIcon} label={intl.string(t.HELP)} />
  </div>
);
