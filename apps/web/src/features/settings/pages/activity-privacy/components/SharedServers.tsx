import { intl, t } from '@discord/i18n';
import { HiddenVisually, InlineNotice, SearchBar, TextButton } from 'discord-mana';
import { useId } from 'react';
import { accountSetting } from '@/features/settings/lib/values';
import { useServerList } from '@/features/settings/pages/activity-privacy/hooks/useServerList';
import { ServerOrderMenu } from './ServerOrderMenu';
import { ServerRows } from './ServerRows';
import styles from './SharedServers.module.css';

const { useValue: useIsSharing } = accountSetting('showCurrentGame');

/** A switch for every server. */
export const SharedServers = () => {
  const listId = useId();
  const isSharing = useIsSharing();
  const list = useServerList();
  const { servers, query, setQuery, order, sort, hasRestricted, toggleAll } = list;

  return (
    <div className={styles.container}>
      {!isSharing && (
        <div className={styles.notice}>
          <InlineNotice
            type="warning"
            role="status"
            message={intl.string(t.ACTIVITY_SHARING_SERVER_SETTINGS_IGNORED_WHEN_NOT_SHARING)}
          />
        </div>
      )}

      <div className={styles.header}>
        <SearchBar
          query={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          placeholder={intl.string(t.SEARCH_MY_SERVERS)}
          aria-label={intl.string(t.SEARCH)}
          inputProps={{ 'aria-controls': listId, 'aria-expanded': true }}
        />

        {servers.length > 0 && (
          <div className={styles.controls}>
            <ServerOrderMenu order={order} onChange={sort} />

            <TextButton
              variant="primary"
              textVariant="body-sm/medium"
              text={intl.string(hasRestricted ? t.TOGGLE_ALL_ON : t.TOGGLE_ALL_OFF)}
              onClick={toggleAll}
            />
          </div>
        )}
      </div>

      <HiddenVisually aria-live="polite" role="region">
        {intl.format(t.ACTIVITY_SHARING_SERVER_COUNT, { count: servers.length })}
      </HiddenVisually>

      <ServerRows id={listId} list={list} />
    </div>
  );
};
