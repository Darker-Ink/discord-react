import { intl, t } from '@discord/i18n';
import { Clickable, UserCircleIcon } from 'discord-mana';
import clsx from 'clsx';
import { useStore } from 'zustand';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';
import styles from './LoadingScreen.module.css';

/** To the accounts on this device, because only one of several servers may be gone. */
export const SwitchAccountLink = () => {
  const hasOtherServers = useStore(accounts.store, (state) => state.accounts.some(({ server }) => server));

  return (
    hasOtherServers && (
      <Clickable className={clsx(styles.link, styles.action)} onClick={() => client.auth.end('switch')}>
        <UserCircleIcon size="xs" color="currentColor" />
        {intl.string(t.SWITCH_ACCOUNTS_MENU_ITEM_TITLE)}
      </Clickable>
    )
  );
};
