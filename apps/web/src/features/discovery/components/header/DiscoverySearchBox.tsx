import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, MagnifyingGlassIcon, SearchBar, tokens } from 'discord-mana';
import type { SearchBoxState } from '@/features/discovery/hooks/useHeaderFit';
import styles from './DiscoverySearchBox.module.css';

interface DiscoverySearchBoxProps {
  text: string;
  onChange: (text: string) => void;
  onSearch: () => void;
  onClear: () => void;

  state: SearchBoxState;
  onOpen: () => void;
  onBlur: () => void;
}

export const DiscoverySearchBox = ({
  text,
  onChange,
  onSearch,
  onClear,
  state,
  onOpen,
  onBlur,
}: DiscoverySearchBoxProps) => {
  if (state === 'button') {
    return (
      <Clickable className={styles.button} aria-label={intl.string(t.SEARCH)} onClick={onOpen}>
        <MagnifyingGlassIcon size="sm" color={tokens.colors.ICON_STRONG} />
      </Clickable>
    );
  }

  return (
    <div className={clsx(styles.box, state === 'floating' && styles.floating)}>
      <SearchBar
        size="sm"
        autoFocus={state === 'floating'}
        query={text}
        placeholder={intl.string(t.SEARCH)}
        onChange={onChange}
        onClear={onClear}
        onBlur={onBlur}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            onSearch();
          }
        }}
      />
    </div>
  );
};
