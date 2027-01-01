import { intl, t } from '@discord/i18n';
import { FocusRing } from 'discord-mana';
import { client } from '@/shared/lib/client';
import styles from './StandingError.module.css';

export const StandingError = () => (
  <div className={styles.error}>
    {intl.string(t.SAFETY_HUB_ERROR_MESSAGE)}

    <FocusRing>
      <button type="button" className={styles.retry} onClick={() => void client.account.loadStanding()}>
        {intl.string(t.SAFETY_HUB_ERROR_ACTION_BUTTON)}
      </button>
    </FocusRing>
  </div>
);
