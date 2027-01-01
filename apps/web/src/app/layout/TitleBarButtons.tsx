import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { CircleQuestionIcon } from 'discord-mana';
import { InboxButton } from './InboxButton';
import { TitleBarButton } from './TitleBarButton';
import styles from './TitleBar.module.css';

/** They don't do anything yet. */
export const TitleBarButtons = () => {
  const hasHelpButton = layout.use('helpButton');

  return (
    <div className={styles.buttons}>
      <InboxButton />
      {hasHelpButton && <TitleBarButton icon={CircleQuestionIcon} label={intl.string(t.HELP)} />}
    </div>
  );
};
