import { intl, t } from '@discord-react/intl';
import {
  HiddenVisually,
  ListAuto,
  ListNavigatorContainer,
  ListNavigatorProvider,
  SearchBar,
  TextButton,
  useListNavigator,
  type ListScrollerHandle,
} from 'discord-mana';
import { useRef, useState } from 'react';
import { openOtherRequests } from '@/features/dms';
import { usePeople, type PeopleTab } from '@/features/friends/hooks/usePeople';
import { getSections } from '@/features/friends/lib/sections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { NoPeople } from './NoPeople';
import { FriendRow } from './FriendRow';
import styles from './PeopleList.module.css';
import { RequestRow } from './RequestRow';
import { SectionTitle } from './SectionTitle';
import { SuggestionRow } from './SuggestionRow';

const TITLE_HEIGHT = 50;

/** With the line above it. */
const ROW_HEIGHT = 62;

const ROWS = { online: FriendRow, all: FriendRow, pending: RequestRow, suggestions: SuggestionRow };

/** The search and the people of a tab. */
export const PeopleList = ({ tab }: { tab: PeopleTab }) => {
  const scrollerRef = useRef<ListScrollerHandle>(null);
  const [search, setSearch] = useState('');
  const people = usePeople(tab, search);
  const sections = getSections(tab, people);
  const Row = ROWS[tab];

  const hasOtherRequests = useClientStore('friends', ({ spam, ignoredRequests }) => {
    return spam.length > 0 || ignoredRequests.length > 0;
  });

  const scrollTo = (method: 'scrollToTop' | 'scrollToBottom') => {
    return new Promise<void>((resolve) => {
      scrollerRef.current?.[method]({ callback: () => requestAnimationFrame(() => resolve()) });
    });
  };

  const navigator = useListNavigator({
    id: 'people-list',
    isEnabled: people.length > 0,
    scrollToStart: () => scrollTo('scrollToTop'),
    scrollToEnd: () => scrollTo('scrollToBottom'),
  });

  if (people.length === 0 && !search) {
    return <NoPeople reason={tab} />;
  }

  return (
    <>
      <div className={styles.search}>
        <SearchBar query={search} onChange={setSearch} onClear={() => setSearch('')} />
      </div>

      <HiddenVisually aria-live="polite" role="status">
        {search && intl.formatToPlainString(t.FRIENDS_SEARCH_RESULTS_COUNT, { count: people.length })}
      </HiddenVisually>

      {people.length === 0 ? (
        <div className={styles.noResults}>
          <NoPeople reason="search" />
        </div>
      ) : (
        <ListNavigatorProvider navigator={navigator}>
          <ListNavigatorContainer>
            {({ ref: containerRef, ...containerProps }) => (
              <ListAuto
                {...containerProps}
                ref={(handle) => {
                  scrollerRef.current = handle;
                  containerRef.current = handle?.getScrollerNode() ?? null;
                }}
                className={styles.list}
                sections={sections.map((section) => section.people.length)}
                sectionHeight={(section) => (sections[section]?.people.length ? TITLE_HEIGHT : 0)}
                rowHeight={ROW_HEIGHT}
                paddingBottom={hasOtherRequests && tab === 'pending' ? 0 : 8}
                renderSection={({ section }) => {
                  const shown = sections[section];

                  return shown && shown.people.length > 0 && <SectionTitle key={shown.id} {...shown} />;
                }}
                renderRow={({ section, row }) => {
                  const person = sections[section]?.people[row];

                  return person && <Row key={person.user.id} {...person} />;
                }}
              />
            )}
          </ListNavigatorContainer>
        </ListNavigatorProvider>
      )}

      {tab === 'pending' && hasOtherRequests && people.length > 0 && (
        <div className={styles.otherRequests}>
          <TextButton
            variant="secondary"
            textVariant="body-xs/medium"
            text={intl.string(t.FRIEND_REQUESTS_VIEW_OTHER_REQUESTS)}
            onClick={() => void openOtherRequests()}
          />
        </div>
      )}
    </>
  );
};
