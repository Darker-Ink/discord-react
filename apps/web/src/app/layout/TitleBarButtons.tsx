import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { CircleQuestionIcon } from 'discord-mana';
import { openHelp } from '@/app/openHelp';
import { InboxButton } from '@/features/inbox';
import { UpdateButton } from '@/features/updates';
import { TitleBarButton } from '@/shared/components/TitleBarButton';
import styles from './TitleBar.module.css';

export const TitleBarButtons = () => {
  const hasHelpButton = layout.use('helpButton');

  return (
    <div className={styles.buttons}>
      <InboxButton />
      {hasHelpButton && <TitleBarButton icon={CircleQuestionIcon} label={intl.string(t.HELP)} onClick={openHelp} />}
      <UpdateButton />
    </div>
  );
};
