import { AdvancedScrollerAuto, Clickable, Dialog, Divider, SearchBar } from 'discord-mana';
import { useState } from 'react';
import { dialCodes, type DialCode } from '@/shared/lib/dialCodes';
import styles from './CountryList.module.css';

export const CountryList = ({ onSelect }: { onSelect: (country: DialCode) => void }) => {
  const [query, setQuery] = useState('');

  const search = query.trim().toLowerCase();
  const countries = dialCodes.filter(({ name }) => name.toLowerCase().includes(search));

  return (
    <Dialog className={styles.list} aria-label="Country">
      <div className={styles.search}>
        <SearchBar
          size="sm"
          query={query}
          placeholder="Search a country"
          autoComplete="off"
          autoFocus
          onChange={setQuery}
          onClear={() => setQuery('')}
        />
      </div>

      <Divider className={styles.divider} />
      {countries.length === 0 && <div className={styles.empty}>None</div>}

      <AdvancedScrollerAuto className={styles.scroller}>
        {countries.map((country) => (
          <Clickable className={styles.country} key={country.id} onClick={() => onSelect(country)}>
            <span className={styles.name}>{country.name}</span>
            <span className={styles.code}>{country.code}</span>
          </Clickable>
        ))}
      </AdvancedScrollerAuto>
    </Dialog>
  );
};
