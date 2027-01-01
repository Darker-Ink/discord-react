import { getSearchKey, isPrivateChannel, MaxLength, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AccessibilityAnnouncer,
  Clickable,
  MagnifyingGlassIcon,
  Popout,
  TokenField,
  XSmallIcon,
  type TokenFieldHandle,
} from 'discord-mana';
import clsx from 'clsx';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useSearchPlace } from '@/features/search/hooks/useSearchPlace';
import { getSearchMode } from '@/features/search/lib/getSearchMode';
import { openSearchFilters } from '@/features/search/lib/openSearchFilters';
import { readSearch } from '@/features/search/lib/readSearch';
import { closeSearch, search } from '@/features/search/lib/searchActions';
import { getChannelAnswer } from '@/features/search/lib/searchableChannels';
import { registerSearchField } from '@/features/search/lib/searchFocus';
import { getSearchText, updateSearchEntry, useSearchEntry } from '@/features/search/lib/searchStore';
import { getFilterName } from '@/features/search/lib/searchWords';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { SearchCalendar } from './SearchCalendar';
import styles from './SearchField.module.css';
import { ConnectedSearchPopout } from './ConnectedSearchPopout';
import type { SearchPopoutHandle } from './SearchPopout';

const isDateWord = (word: string) => word === 'before' || word === 'during' || word === 'after';

const OpenSearchField = ({ channel }: { channel: Channel }) => {
  const { place, name } = useSearchPlace(channel);
  const key = getSearchKey(place);
  const { text } = useSearchEntry(key);
  const hasFound = useClientStore('search', ({ searches }) => (searches[key]?.total ?? 0) > 0);
  const canClear = text !== '' || hasFound;

  // All DMs share one search, but each has its own history.
  const historyId = place.type === 'guild' ? place.id : channel.id;

  const [selection, setSelection] = useState({ start: text.length, end: text.length });
  const [isOpen, setIsOpen] = useState(false);
  const [markedId, setMarkedId] = useState<string>();

  const popoutId = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<TokenFieldHandle>(null);
  const popoutRef = useRef<SearchPopoutHandle>(null);

  /** The change comes from a suggestion, which says itself whether the popout stays open. */
  const isInserting = useRef(false);

  const mode = useMemo(() => getSearchMode(readSearch(text, place).parts, selection), [text, place, selection]);

  const label =
    place.type === 'directMessages'
      ? intl.string(t.CROSS_DM_SEARCH_PLACEHOLDER_SHORT)
      : intl.formatToPlainString(t.SEARCH_CONTEXT_PLACEHOLDER, { name });

  const getTokens = useCallback(
    (value: string) =>
      readSearch(value, place).parts.flatMap(({ kind, word, text: part, start }) => {
        if (kind === 'text') {
          return [];
        }

        return [
          {
            start,
            end: start + part.length,
            className: clsx(styles.token, kind === 'name' ? styles.name : styles.answer),
            isAtomic: kind === 'name' || word === 'has' || word === 'authorType',
          },
        ];
      }),
    [place],
  );

  const close = () => {
    setIsOpen(false);

    if (!getSearchText(key)) {
      closeSearch(key);
    }
  };

  const submit = (value = text) => {
    if (search(place, value, historyId)) {
      AccessibilityAnnouncer.announce(intl.string(t.SEARCH_STARTED_A11Y_ANNOUNCE));
      setIsOpen(false);
    }
  };

  const replace = (value: string, range?: { start: number; end: number }) => {
    isInserting.current = true;
    editorRef.current?.replace(value, range);

    // The editor tells about it at the end of this turn.
    void Promise.resolve().then(() => {
      isInserting.current = false;
    });
  };

  const insert = (value: string, isDone: boolean) => {
    const range = 'range' in mode ? mode.range : { start: 0, end: 0 };
    const needsSpace = range.start > 0 && text[range.start - 1] !== ' ' && !value.startsWith(' ');
    const added = `${needsSpace ? ' ' : ''}${value}${value.endsWith(' ') ? '' : ' '}`;

    replace(added, range);

    if (isDone) {
      submit(`${text.slice(0, range.start)}${added}${text.slice(range.end)}`);
    } else {
      editorRef.current?.focus();
      setIsOpen(true);
    }
  };

  const clear = () => {
    const isFocused = editorRef.current?.isFocused();

    if (text) {
      editorRef.current?.replace('');
      closeSearch(key);
    }

    if (isFocused || !text) {
      editorRef.current?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
        event.preventDefault();

        if (!popoutRef.current?.select()) {
          submit();
        }

        break;

      case 'Escape':
        event.preventDefault();
        event.stopPropagation();

        if (text) {
          replace('');
          setIsOpen(true);
        } else {
          editorRef.current?.blur();
        }

        break;

      case 'ArrowUp':
        event.preventDefault();
        event.stopPropagation();
        popoutRef.current?.move(-1);

        break;

      case 'ArrowDown':
        event.preventDefault();
        event.stopPropagation();
        popoutRef.current?.move(1);
    }
  };

  const handleBlur = ({ relatedTarget }: FocusEvent) => {
    if (!relatedTarget || !document.getElementById(popoutId)?.contains(relatedTarget)) {
      close();
    }
  };

  useEffect(() =>
    registerSearchField(({ fillsChannel }) => {
      editorRef.current?.focus();

      if (fillsChannel && (!isPrivateChannel(channel) || place.type === 'directMessages')) {
        replace(`${getFilterName('in')} ${getChannelAnswer(channel)} `);
        setIsOpen(true);
      }
    }),
  );

  return (
    <div className={styles.field} role="search" ref={fieldRef} onMouseDown={(event) => event.stopPropagation()}>
      <Popout
        targetElementRef={fieldRef}
        position="bottom"
        animation={Popout.Animation.NONE}
        autoInvert={false}
        shouldShow={isOpen}
        onRequestClose={close}
        renderPopout={() =>
          mode.type === 'answer' && isDateWord(mode.word) ? (
            <SearchCalendar id={popoutId} onSelect={(day) => insert(day, true)} />
          ) : (
            <ConnectedSearchPopout
              ref={popoutRef}
              id={popoutId}
              channel={channel}
              place={place}
              historyId={historyId}
              text={text}
              mode={mode}
              onInsert={insert}
              onSearch={submit}
              onOpenFilters={() => openSearchFilters(channel, place)}
              onMark={setMarkedId}
            />
          )
        }
      >
        {() => (
          <TokenField
            ref={editorRef}
            className={styles.editor}
            value={text}
            getTokens={getTokens}
            maxLength={MaxLength.SearchQuery}
            placeholder={label}
            role="combobox"
            aria-label={label}
            aria-expanded={isOpen}
            aria-controls={isOpen ? popoutId : undefined}
            aria-activedescendant={isOpen ? markedId : undefined}
            aria-autocomplete="list"
            onChange={(value, range) => {
              updateSearchEntry(key, { text: value });
              setSelection(range);

              if (!isInserting.current && editorRef.current?.isFocused()) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsOpen(true)}
            onBlur={handleBlur}
          />
        )}
      </Popout>

      <Clickable
        className={clsx(styles.button, canClear && styles.clearButton)}
        aria-label={intl.string(canClear ? t.CLEAR : t.SEARCH)}
        aria-hidden={!canClear}
        tabIndex={canClear ? 0 : -1}
        onMouseDown={(event) => event.preventDefault()}
        onClick={clear}
      >
        {canClear ? (
          <XSmallIcon size="xs" color="currentColor" />
        ) : (
          <MagnifyingGlassIcon size="xs" color="currentColor" />
        )}
      </Clickable>
    </div>
  );
};

/** The search in the channel header. */
export const SearchField = ({ channelId }: { channelId: string }) => {
  const channel = useChannel(channelId);

  return channel ? <OpenSearchField channel={channel} /> : null;
};
