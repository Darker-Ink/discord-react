import { Permissions, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, Dialog, Heading, SearchBar, ThreadIcon } from 'discord-mana';
import { useState } from 'react';
import { useCanCreateThreads } from '@/features/threads/hooks/useThreadPrivacy';
import { openThread } from '@/features/threads/lib/openThread';
import { openNewThread } from '@/features/threads/lib/threadPanels';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { FoundThreads } from './FoundThreads';
import styles from './ThreadBrowser.module.css';
import { ThreadList } from './ThreadList';

interface ThreadBrowserProps {
  channel: Channel;
  onClose: () => void;
}

export const ThreadBrowser = ({ channel, onClose }: ThreadBrowserProps) => {
  const [query, setQuery] = useState('');

  /** What was searched for. It only changes with enter. */
  const [searchedName, setSearchedName] = useState('');

  const { can } = usePermissions(channel.id);
  const canCreate = useCanCreateThreads(channel);

  const changeQuery = (next: string) => {
    setQuery(next);

    if (!next) {
      setSearchedName('');
    }
  };

  const open = (thread: Channel, isInPanel: boolean) => {
    onClose();
    openThread(thread, { isFullView: !isInPanel });
  };

  const createThread = () => {
    onClose();
    openNewThread(channel.id);
  };

  const listProps = { channelId: channel.id, onOpen: open, onCreate: canCreate ? createThread : undefined };

  return (
    <Dialog className={styles.browser} aria-label={intl.string(t.THREAD_BROWSER_TITLE)}>
      <header className={styles.header}>
        <ThreadIcon color="currentColor" className={styles.icon} />

        <Heading variant="heading-sm/semibold" className={styles.title}>
          {intl.string(t.THREAD_BROWSER_TITLE)}
        </Heading>

        {can(Permissions.ReadMessageHistory) && (
          <div className={styles.search}>
            <div className={styles.field}>
              <SearchBar
                size="sm"
                autoFocus
                query={query}
                placeholder={intl.string(t.SEARCH_THREAD_NAMES)}
                aria-label={intl.string(t.SEARCH_THREAD_NAMES)}
                onChange={changeQuery}
                onClear={() => changeQuery('')}
                onKeyDown={({ key }) => key === 'Enter' && setSearchedName(query.trim())}
              />
            </div>
          </div>
        )}

        {canCreate && (
          <div className={styles.create}>
            <Button size="sm" text={intl.string(t.CREATE)} onClick={createThread} />
          </div>
        )}
      </header>

      {searchedName ? (
        <FoundThreads key={searchedName} {...listProps} name={searchedName} />
      ) : (
        <ThreadList {...listProps} />
      )}
    </Dialog>
  );
};
