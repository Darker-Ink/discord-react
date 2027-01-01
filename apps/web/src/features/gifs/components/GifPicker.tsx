import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ArrowSmallLeftIcon, Clickable, createExpressionPickerStore, Heading, SearchBar } from 'discord-mana';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFavoriteGifs } from '@/features/gifs/hooks/useFavoriteGifs';
import { useGifSearch } from '@/features/gifs/hooks/useGifSearch';
import { filterFavorites, type ShownGif } from '@/features/gifs/lib/gifs';
import { NoPickerResults } from '@/shared/components/NoPickerResults/NoPickerResults';
import { GifCategories, type GifSource } from './GifCategories';
import styles from './GifPicker.module.css';
import { GifPlaceholders } from './GifPlaceholders';
import { GifResults, MAX_COLUMNS, type GifSelectOptions } from './GifResults';
import { NoFavoriteGifs } from './NoFavoriteGifs';

type View = 'categories' | 'favorites' | 'trending' | 'search';

interface GifPickerProps {
  className?: string;

  /** In pixels. */
  width: number;

  /** Without them it also starts without the last search. */
  hasFavorites?: boolean;

  onSelect: (gif: ShownGif, options: GifSelectOptions) => void;
}

export const GifPicker = ({ className, width, hasFavorites = true, onSelect }: GifPickerProps) => {
  const [store] = useState(() => createExpressionPickerStore(hasFavorites));
  const { searchQuery: query } = useSyncExternalStore(store.subscribeAll, store.getState);
  const [view, setView] = useState<View>(query === '' ? 'categories' : 'search');
  const searchRef = useRef<HTMLInputElement>(null);
  const suggestedForRef = useRef('');
  const favorites = useFavoriteGifs();
  const { results, suggestions, search, loadTrending, loadSuggestions, clear } = useGifSearch();

  useEffect(() => {
    const { searchQuery } = store.getState();

    // From another tab.
    if (searchQuery !== '') {
      search(searchQuery, { isTyping: false });
    }
  }, [store, search]);

  const goBack = () => {
    store.setSearchQuery('');
    clear();
    setView('categories');
    searchRef.current?.focus();
  };

  const startSearch = (text: string, isTyping: boolean) => {
    if (text === '') {
      goBack();

      return;
    }

    store.setSearchQuery(text);
    setView('search');
    search(text, { isTyping });
  };

  const open = (source: GifSource) => {
    if (source.type === 'category') {
      startSearch(source.name, false);
      searchRef.current?.focus();

      return;
    }

    setView(source.type);

    if (source.type === 'trending') {
      loadTrending();
    }
  };

  const suggest = () => {
    const { query: shownQuery } = results;

    if (shownQuery && shownQuery !== suggestedForRef.current) {
      suggestedForRef.current = shownQuery;
      loadSuggestions(shownQuery);
    }
  };

  const renderHeader = () => {
    switch (view) {
      case 'trending':
        return (
          <Heading variant="heading-sm/semibold" className={styles.title}>
            {intl.string(t.GIF_PICKER_RESULT_TYPE_TRENDING_GIFS)}
          </Heading>
        );

      case 'favorites':
        return (
          <div className={styles.favorites}>
            <Heading variant="heading-sm/semibold" lineClamp={1} className={styles.title}>
              {intl.string(t.CATEGORY_FAVORITE)}
            </Heading>

            {favorites.length > 0 && (
              <SearchBar
                ref={searchRef}
                autoFocus
                query={query}
                placeholder={intl.string(t.SEARCH_FAVORITE_GIFS)}
                aria-label={intl.string(t.SEARCH_FAVORITE_GIFS)}
                onChange={store.setSearchQuery}
                onClear={() => store.setSearchQuery('')}
              />
            )}
          </div>
        );

      default:
        return (
          <SearchBar
            ref={searchRef}
            autoFocus
            query={query}
            placeholder={intl.string(t.SEARCH_KLIPY)}
            aria-label={intl.string(t.SEARCH_KLIPY)}
            onChange={(text) => startSearch(text, true)}
            onClear={goBack}
          />
        );
    }
  };

  const renderGifs = () => {
    switch (view) {
      case 'categories':
        return <GifCategories width={width} hasFavorites={hasFavorites} onSelect={open} />;

      case 'favorites': {
        const shown = filterFavorites(favorites, query);

        if (shown.length === 0 && query === '') {
          return <NoFavoriteGifs />;
        }

        return shown.length === 0 ? (
          <NoPickerResults text={intl.string(t.NO_GIF_FAVORITES_SEARCH_RESULTS)} />
        ) : (
          <GifResults key={query} gifs={shown} onSelect={onSelect} />
        );
      }

      default:
        if (results.gifs.length > 0) {
          return (
            <GifResults
              key={results.query}
              gifs={results.gifs}
              suggestions={suggestions}
              onSelect={onSelect}
              onSuggestionSelect={(suggestion) => startSearch(suggestion, false)}
              onNearEnd={suggest}
            />
          );
        }

        return view === 'search' && results.query === query ? (
          <NoPickerResults text={intl.string(t.NO_GIF_SEARCH_RESULTS)} />
        ) : (
          <GifPlaceholders maxColumns={MAX_COLUMNS} />
        );
    }
  };

  return (
    <div
      role="tabpanel"
      className={clsx(styles.picker, className)}
      onKeyDown={(event) => {
        // Everywhere else it closes the picker.
        if (event.key === 'Escape' && view !== 'categories') {
          event.preventDefault();
          event.stopPropagation();
          goBack();
        }
      }}
    >
      <div className={styles.header}>
        {view !== 'categories' && (
          <Clickable aria-label={intl.string(t.BACK)} className={styles.back} onClick={goBack}>
            <ArrowSmallLeftIcon size="md" color="currentColor" />
          </Clickable>
        )}

        {renderHeader()}
      </div>

      <div className={styles.content}>{renderGifs()}</div>
    </div>
  );
};
