import type { SearchSort } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { ArrowsUpDownIcon, Button, Menu, MenuGroup, MenuRadioItem, Popout } from 'discord-mana';
import { useRef } from 'react';
import { sortResults } from '@/features/search/lib/searchActions';

const SORTS: [sort: SearchSort, label: PlainMessage][] = [
  ['newest', t.SEARCH_NEWEST],
  ['oldest', t.SEARCH_OLDEST],
  ['relevant', t.SEARCH_MOST_RELEVANT],
];

export const SortResultsButton = ({ searchKey, sort }: { searchKey: string; sort: SearchSort }) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      renderPopout={({ closePopout }) => (
        <Menu
          navId="search-sort"
          aria-label={intl.string(t.SEARCH_SORT_BY_MENU_A11Y_LABEL)}
          onClose={closePopout}
          onSelect={closePopout}
        >
          <MenuGroup>
            {SORTS.map(([value, label]) => (
              <MenuRadioItem
                key={value}
                id={value}
                group="sort"
                label={intl.string(label)}
                checked={value === sort}
                action={() => sortResults(searchKey, value)}
              />
            ))}
          </MenuGroup>
        </Menu>
      )}
    >
      {(props) => (
        <Button
          {...props}
          buttonRef={ref}
          variant="secondary"
          size="sm"
          icon={ArrowsUpDownIcon}
          text={intl.string(t.SORT)}
        />
      )}
    </Popout>
  );
};
