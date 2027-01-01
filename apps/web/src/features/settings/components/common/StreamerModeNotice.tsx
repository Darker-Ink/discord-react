import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { openSettings } from '@/features/settings/lib/openSettings';
import { getArtworkURL } from '@/shared/lib/cdn';
import styles from './StreamerModeNotice.module.css';

const ARTWORK = '5324ca0a8264aa1122411939df44225b50d340cec24eb1bde824e850cb32e379';

/** In place of a page that others shouldn't see. */
export const StreamerModeNotice = () => (
  <div className={styles.notice}>
    <img src={getArtworkURL(ARTWORK)} width={288} height={162} alt="" />
    <Button text={intl.string(t.STREAMER_MODE_ENABLED)} onClick={() => openSettings('streamer_mode_category')} />
  </div>
);
