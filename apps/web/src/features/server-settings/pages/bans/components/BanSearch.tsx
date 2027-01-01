import { intl, t } from '@discord/i18n';
import { Button, SearchBar } from 'discord-mana';
import { useState } from 'react';
import styles from './BanSearch.module.css';

interface BanSearchProps {
  /** What the list shows. It only follows the field when it's searched for, or empty. */
  onChangeQuery: (query: string) => void;

  /** Gets more bans from the server. */
  onSearch: (query: string) => Promise<void>;
}

export const BanSearch = ({ onChangeQuery, onSearch }: BanSearchProps) => {
  const [text, setText] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const change = (next: string) => {
    setText(next);

    if (!next.trim()) {
      onChangeQuery(next);
    }
  };

  const search = async () => {
    if (isSearching) {
      return;
    }

    onChangeQuery(text);

    if (text.trim()) {
      setIsSearching(true);
      await onSearch(text);
      setIsSearching(false);
    }
  };

  return (
    <div className={styles.search}>
      <SearchBar
        query={text}
        placeholder={intl.string(t.BANS_SEARCH_PLACEHOLDER_NEW)}
        aria-label={intl.string(t.BANS_SEARCH_PLACEHOLDER_NEW)}
        onChange={change}
        onClear={() => change('')}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            void search();
          }
        }}
      />

      <Button text={intl.string(t.SEARCH)} loading={isSearching} disabled={isSearching} onClick={() => void search()} />
    </div>
  );
};
