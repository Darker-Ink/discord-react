import { Permissions, type Channel } from '@discord-react/core';
import { Button, Dialog, Heading, SearchBar, ThreadIcon } from 'discord-mana';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getChannelPath } from '@/shared/lib/routes';
import { FoundThreads } from './FoundThreads';
import styles from './ThreadBrowser.module.css';
import { ThreadList } from './ThreadList';

/** Making threads isn't built yet. */
const createThread = () => undefined;

interface ThreadBrowserProps {
  channel: Channel;
  onClose: () => void;
}

export const ThreadBrowser = ({ channel, onClose }: ThreadBrowserProps) => {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState('');

  /** What was searched for. It only changes with enter. */
  const [searchedName, setSearchedName] = useState('');

  const { can } = usePermissions(channel.id);
  const canCreate = can(Permissions.CreatePublicThreads) || can(Permissions.CreatePrivateThreads);

  const changeQuery = (next: string) => {
    setQuery(next);

    if (!next) {
      setSearchedName('');
    }
  };

  const openThread = (thread: Channel) => {
    onClose();
    navigate(getChannelPath(thread.guild_id, thread.id));
  };

  const listProps = { channelId: channel.id, onOpen: openThread, onCreate: canCreate ? createThread : undefined };

  return (
    <Dialog className={styles.browser} aria-label="Threads">
      <header className={styles.header}>
        <ThreadIcon color="currentColor" className={styles.icon} />

        <Heading variant="heading-sm/semibold" className={styles.title}>
          Threads
        </Heading>

        {can(Permissions.ReadMessageHistory) && (
          <div className={styles.search}>
            <div className={styles.field}>
              <SearchBar
                size="sm"
                autoFocus
                query={query}
                placeholder="Search for Thread Name"
                aria-label="Search for Thread Name"
                onChange={changeQuery}
                onClear={() => changeQuery('')}
                onKeyDown={({ key }) => key === 'Enter' && setSearchedName(query.trim())}
              />
            </div>
          </div>
        )}

        {canCreate && (
          <div className={styles.create}>
            <Button size="sm" text="Create" onClick={createThread} />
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
