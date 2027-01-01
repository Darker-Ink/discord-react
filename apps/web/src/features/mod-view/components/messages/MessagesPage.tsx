import { getSearchKey, type SearchFilters } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, InlineNotice } from 'discord-mana';
import { useEffect } from 'react';
import { SubpageHeader } from '@/features/mod-view/components/ModPageHeader';
import { ResultList, ResultPages } from '@/features/search';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './MessagesPage.module.css';

interface MessagesPageProps {
  guildId: string;
  filters: SearchFilters;
  onBack: () => void;
}

/** What someone wrote in the server, newest first. */
export const MessagesPage = ({ guildId, filters, onBack }: MessagesPageProps) => {
  const key = getSearchKey({ type: 'guild', id: guildId, purpose: 'modView' });
  const results = useClientStore('search', ({ searches }) => searches[key]);

  useEffect(() => {
    void client.search.start({ type: 'guild', id: guildId, purpose: 'modView' }, filters);

    return () => client.search.clear(key);
  }, [guildId, filters, key]);

  return (
    <>
      <SubpageHeader onBack={onBack} />

      <AdvancedScrollerThin className={styles.results}>
        {results?.status === 'failed' && (
          <InlineNotice
            type="critical"
            role="alert"
            message={intl.string(t.ERROR_OCCURRED_TRY_AGAIN)}
            action={{ text: intl.string(t.TRY_AGAIN), onClick: () => void client.search.retry(key) }}
          />
        )}

        {results?.status === 'loaded' && (
          <>
            <ResultList results={results} />
            <ResultPages results={results} />
          </>
        )}
      </AdvancedScrollerThin>
    </>
  );
};
