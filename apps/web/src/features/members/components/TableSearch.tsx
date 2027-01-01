import { getSortedRoles, isAboveRole, isDefaultMemberSearch, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ArrowsUpDownIcon, Button, Heading, Popout, SearchBar } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { useTableRights } from '@/features/members/hooks/useTableRights';
import { moderationModals } from '@/features/moderation';
import { useCurrentUser, useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { SortMenu } from './menus/SortMenu';
import styles from './TableSearch.module.css';

/** Searches once the user stops writing. */
const SEARCH_DELAY = 300;

export const TableSearch = ({ guild }: { guild: Guild }) => {
  const search = useMemberSearch(guild.id);
  const [query, setQuery] = useState(search.filters.query);
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guild.id, userId);
  const { canPrune } = useTableRights(guild.id);
  const sortRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const searchFor = (next: string) => void client.memberSearch.setFilters(guild.id, { query: next.trim() });

  const write = (next: string) => {
    setQuery(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => searchFor(next), SEARCH_DELAY);
  };

  const clear = () => {
    setQuery('');
    clearTimeout(timer.current);
    searchFor('');
  };

  const openPrune = () => {
    const roles = getSortedRoles(guild).filter((role) => {
      return role.id !== guild.id && isAboveRole(guild, userId, member, role);
    });

    void moderationModals.prune.open({ guild, roles });
  };

  return (
    <div className={styles.header}>
      <div className={styles.title}>
        <Heading variant="heading-sm/medium">
          {intl.string(
            isDefaultMemberSearch(search) ? t.MEMBER_SAFETY_TABLE_TITLE : t.MEMBER_SAFETY_TABLE_TITLE_SEARCH,
          )}
        </Heading>
      </div>

      <div className={styles.search}>
        <SearchBar
          size="sm"
          query={query}
          placeholder={intl.string(t.MEMBER_SAFETY_TABLE_SEARCH_PLACEHOLDER)}
          onChange={write}
          onClear={clear}
          autoComplete="off"
          inputProps={{ autoCapitalize: 'none', autoCorrect: 'off', spellCheck: 'false' }}
        />
      </div>

      <Popout
        targetElementRef={sortRef}
        animation={Popout.Animation.FADE}
        position="bottom"
        align="left"
        spacing={4}
        renderPopout={({ closePopout }) => <SortMenu guildId={guild.id} onClose={closePopout} />}
      >
        {(props) => (
          <Button
            {...props}
            buttonRef={sortRef}
            size="sm"
            variant="secondary"
            icon={ArrowsUpDownIcon}
            text={intl.string(t.SORT)}
          />
        )}
      </Popout>

      {canPrune && (
        <Button
          size="sm"
          variant="critical-secondary"
          text={intl.string(t.PRUNE)}
          aria-label={intl.string(t.PRUNE_MEMBERS)}
          onClick={openPrune}
        />
      )}
    </div>
  );
};
