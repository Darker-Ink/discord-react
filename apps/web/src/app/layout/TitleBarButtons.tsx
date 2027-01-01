import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { CircleQuestionIcon } from 'discord-mana';
import { InboxButton } from '@/features/inbox';
import { UpdateButton } from '@/features/updates';
import { TitleBarButton } from '@/shared/components/TitleBarButton';
import styles from './TitleBar.module.css';

const openHelp = () => void window.open(DiscordURL.Support, '_blank', 'noopener,noreferrer');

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
