import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { CircleQuestionIcon, InboxIcon } from 'discord-mana';
import { TitleBarButton } from './TitleBarButton';
import styles from './TitleBar.module.css';

/** They don't do anything yet. */
export const TitleBarButtons = () => {
  const hasHelpButton = layout.use('helpButton');

  return (
    <div className={styles.buttons}>
      <TitleBarButton icon={InboxIcon} label={intl.string(t.INBOX)} />
      {hasHelpButton && <TitleBarButton icon={CircleQuestionIcon} label={intl.string(t.HELP)} />}
    </div>
  );
};
