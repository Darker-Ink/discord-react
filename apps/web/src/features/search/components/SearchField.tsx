import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { XSmallIcon, Clickable, MagnifyingGlassIcon } from 'discord-mana';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useSearchPlace } from '@/features/search/hooks/useSearchPlace';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './SearchField.module.css';

const OpenSearchField = ({ channel }: { channel: Channel }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const label = intl.formatToPlainString(t.SEARCH_CONTEXT_PLACEHOLDER, { name: useSearchPlace(channel) });

  const clear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') {
      return;
    }

    event.stopPropagation();

    if (query) {
      setQuery('');
    } else {
      inputRef.current?.blur();
    }
  };

  return (
    <div className={styles.field} role="search" onMouseDown={(event) => event.stopPropagation()}>
      <input
        ref={inputRef}
        className={styles.input}
        value={query}
        placeholder={label}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        onChange={({ target }) => setQuery(target.value)}
        onKeyDown={handleKeyDown}
      />

      <Clickable
        className={styles.button}
        aria-label={intl.string(query ? t.CLEAR : t.SEARCH)}
        tabIndex={query ? 0 : -1}
        onClick={query ? clear : () => inputRef.current?.focus()}
      >
        {query ? <XSmallIcon size="xs" color="currentColor" /> : <MagnifyingGlassIcon size="xs" color="currentColor" />}
      </Clickable>
    </div>
  );
};

/** The search in the channel header. */
export const SearchField = ({ channelId }: { channelId: string }) => {
  const channel = useChannel(channelId);

  return channel ? <OpenSearchField channel={channel} /> : null;
};
