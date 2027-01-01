import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import hiddenDesk from '@/features/settings/assets/hidden-desk.svg';
import { openSettings } from '@/features/settings/lib/openSettings';
import styles from './StreamerModeNotice.module.css';

/** In place of a page that others shouldn't see. */
export const StreamerModeNotice = () => (
  <div className={styles.notice}>
    <img src={hiddenDesk} width={288} height={162} alt="" />
    <Button text={intl.string(t.STREAMER_MODE_ENABLED)} onClick={() => openSettings('streamer_mode_category')} />
  </div>
);
