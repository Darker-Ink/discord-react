import { intl, t } from '@discord/i18n';
import { Clickable, Text, XSmallIcon } from 'discord-mana';
import { useStore } from 'zustand';
import { serverHintStore } from '@/features/profile-editor/lib/serverHintStore';
import styles from './ServerHint.module.css';

/** Says what a server's profile is for, until it's closed once. */
export const ServerHint = () => {
  const isDismissed = useStore(serverHintStore, (state) => state.isDismissed);

  if (isDismissed) {
    return null;
  }

  return (
    <div className={styles.hint}>
      <Text variant="body-sm/normal" color="text-default">
        {intl.string(t.USER_PROFILE_EDITING_PER_SERVER_NITRO_NOTICE)}
      </Text>

      <Clickable
        className={styles.dismiss}
        aria-label={intl.string(t.USER_PROFILE_EDITING_NOTICE_DISMISS_BUTTON_LABEL)}
        onClick={() => serverHintStore.setState({ isDismissed: true })}
      >
        <XSmallIcon size="refresh_sm" color="currentColor" />
      </Clickable>
    </div>
  );
};
