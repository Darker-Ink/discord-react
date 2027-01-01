import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, Heading, Text, type AdvancedScrollerHandle } from 'discord-mana';
import { useMemo, useRef, useState } from 'react';
import darkPicture from '@/features/server-settings/assets/nobody-dark.svg';
import lightPicture from '@/features/server-settings/assets/nobody-light.svg';
import { EmptyPicture } from '@/features/server-settings/components/EmptyPicture';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { goToPage } from '@/features/server-settings/lib/goToPage';
import { Pagination } from '@/shared/components/Pagination';
import { BanRow } from './components/BanRow';
import { BanSearch } from './components/BanSearch';
import { BATCH_SIZE, useBans } from './hooks/useBans';
import { findBans } from './lib/banSearch';
import styles from './BansPage.module.css';

const PAGE_SIZE = 100;

export const BansPage = () => {
  const guild = useOpenGuild();
  const { bans, loadMore, search } = useBans(guild.id);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const scrollerRef = useRef<AdvancedScrollerHandle>(null);

  const found = useMemo(() => findBans([...bans.values()], query), [bans, query]);

  // A full batch means that there can be more.
  const hasMore = found.length > 0 && found.length % BATCH_SIZE === 0;
  const pageCount = Math.ceil(found.length / PAGE_SIZE) + Number(hasMore);

  const changeQuery = (next: string) => {
    setQuery(next);
    setPage(0);
  };

  const openPage = (next: number) => {
    scrollerRef.current?.getScrollerNode()?.scrollTo({ top: 0 });
    setPage(next);

    if (hasMore && !query.trim() && (next + 2) * PAGE_SIZE > found.length) {
      loadMore(found.at(-1)?.user.id);
    }
  };

  return (
    <div className={styles.page}>
      <div>
        <Heading variant="heading-lg/semibold">{intl.string(t.BANS_HEADER_NEW)}</Heading>

        <Text variant="body-sm/normal" className={styles.description}>
          {intl.format(t.BANS_HINT, { onModerationClick: () => goToPage('safety', 'spam') })}
        </Text>

        <BanSearch onChangeQuery={changeQuery} onSearch={search} />
      </div>

      <div className={styles.bans}>
        {found.length > 0 ? (
          <AdvancedScrollerThin ref={scrollerRef} className={styles.list} role="listbox">
            {found.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((ban) => (
              <BanRow key={ban.user.id} guildId={guild.id} ban={ban} />
            ))}
          </AdvancedScrollerThin>
        ) : (
          <EmptyPicture
            darkPicture={darkPicture}
            lightPicture={lightPicture}
            width={256}
            height={212}
            title={intl.string(t.NO_BANS)}
            note={intl.string(t.BANS_NO_USERS_BANNED)}
          />
        )}
      </div>

      <div>
        <Pagination page={page} count={pageCount} onChange={openPage} className={styles.pages} />
      </div>
    </div>
  );
};
