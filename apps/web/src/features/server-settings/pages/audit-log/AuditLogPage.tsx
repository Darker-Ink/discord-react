import { intl, t } from '@discord/i18n';
import { streamerMode } from '@discord/settings';
import {
  AdvancedScrollerAuto,
  Button,
  Divider,
  Heading,
  ListNavigatorContainer,
  ListNavigatorProvider,
  Spinner,
  SpinnerTypes,
  type AdvancedScrollerHandle,
} from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { StreamerModeNotice } from '@/features/settings';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { AuditFilters } from './components/AuditFilters';
import { AuditRow } from './components/AuditRow';
import { NoEntries } from './components/NoEntries';
import { useAuditLog, type AuditFilter } from './hooks/useAuditLog';
import styles from './AuditLogPage.module.css';

/** After so many pages that turned out too short to scroll, people press a button for the next one. */
const MAX_SHORT_PAGES = 2;

const LoadingSpinner = () => <Spinner type={SpinnerTypes.SPINNING_CIRCLE} />;

export const AuditLogPage = () => {
  const guild = useOpenGuild();
  const isHidden = streamerMode.use('isOn');
  const log = useAuditLog(guild);
  const { entries, data, hasMore, isLoading, isLoadingMore, hasError, loadMore } = log;

  const [openId, setOpenId] = useState<string | null>(null);
  const [shortPages, setShortPages] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const { navigator, listRef: scrollerRef, setList } = useScrollerListNavigator<AdvancedScrollerHandle>('audit-log');
  const hasButton = shortPages > MAX_SHORT_PAGES;

  // A page of entries that belong together may not even fill the window, and then there's nothing to scroll.
  useEffect(() => {
    const scroller = scrollerRef.current?.getScrollerNode();
    const isAtEnd = scroller && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 1;

    if (entries.length > 0 && isAtEnd && hasMore && !hasButton) {
      setShortPages((count) => count + 1);
      loadMore();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only new entries are a reason to look.
  }, [entries.length]);

  useEffect(() => {
    if (!openId) {
      return;
    }

    const close = (event: MouseEvent) => {
      if (!listRef.current?.querySelector('[data-open]')?.contains(event.target as Node)) {
        setOpenId(null);
      }
    };

    // The press that opens it has to be over first.
    document.addEventListener('click', close);

    return () => document.removeEventListener('click', close);
  }, [openId]);

  const changeFilter = (changes: AuditFilter) => {
    setShortPages(0);
    log.changeFilter(changes);
  };

  const renderContent = () => {
    if (isHidden) {
      return <StreamerModeNotice />;
    }

    if (isLoading) {
      return <LoadingSpinner />;
    }

    if (entries.length === 0) {
      return <NoEntries hasError={hasError} />;
    }

    return (
      <ListNavigatorProvider navigator={navigator}>
        <ListNavigatorContainer>
          {({ ref: _ref, ...props }) => (
            <div ref={listRef} {...props} className={styles.list}>
              {entries.map((entry) => (
                <AuditRow
                  key={entry.id}
                  entry={entry}
                  data={data}
                  isOpen={entry.id === openId}
                  onToggle={() => setOpenId(entry.id === openId ? null : entry.id)}
                />
              ))}
            </div>
          )}
        </ListNavigatorContainer>
      </ListNavigatorProvider>
    );
  };

  return (
    <AdvancedScrollerAuto
      ref={setList}
      className={styles.scroller}
      onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
        if (scrollHeight - scrollTop - clientHeight < 1) {
          loadMore();
        }
      }}
    >
      <div className={styles.page}>
        <div className={styles.header}>
          <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_SETTINGS_LABEL_AUDIT_LOG)}</Heading>
          {!isHidden && <AuditFilters guild={guild} filter={log.filter} onChange={changeFilter} />}
        </div>

        <Divider className={styles.divider} />
        {renderContent()}

        {hasButton && hasMore && !isHidden && (
          <div className={styles.more}>
            <Button variant="secondary" text={intl.string(t.LOAD_MORE)} onClick={loadMore} />
          </div>
        )}

        {isLoadingMore && !isHidden && !isLoading && <LoadingSpinner />}
      </div>
    </AdvancedScrollerAuto>
  );
};
