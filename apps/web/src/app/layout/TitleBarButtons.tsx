import { CircleQuestionIcon, InboxIcon } from 'discord-mana';
import { TitleBarButton } from './TitleBarButton';
import styles from './TitleBar.module.css';

/** They don't do anything yet. */
export const TitleBarButtons = () => (
  <div className={styles.buttons}>
    <TitleBarButton icon={InboxIcon} label="Inbox" />
    <TitleBarButton icon={CircleQuestionIcon} label="Help" />
  </div>
);
